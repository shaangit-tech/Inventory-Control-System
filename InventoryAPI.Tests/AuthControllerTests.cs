using FluentAssertions;
using InventoryAPI.Controllers;
using InventoryAPI.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Moq;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;

namespace InventoryAPI.Tests
{
    public class AuthControllerTests
    {
        private readonly Mock<UserManager<ApplicationUser>> _userManagerMock;
        private readonly Mock<IConfiguration> _configurationMock;
        private readonly AuthController _controller;

        public AuthControllerTests()
        {
            var store = new Mock<IUserStore<ApplicationUser>>();
            _userManagerMock = new Mock<UserManager<ApplicationUser>>(store.Object, null, null, null, null, null, null, null, null);
            _configurationMock = new Mock<IConfiguration>();

            _configurationMock.Setup(c => c["Jwt:Key"]).Returns("THIS_IS_A_TEST_KEY_12345678901234567890");
            _configurationMock.Setup(c => c["Jwt:Issuer"]).Returns("TestIssuer");

            _controller = new AuthController(_userManagerMock.Object, _configurationMock.Object);
        }

        [Fact]
        public async Task Register_ShouldReturnOk_WhenUserCreatedSuccessfully()
        {
            // Arrange
            var registerModel = new RegisterModel
            {
                Username = "testuser",
                Email = "test@example.com",
                FullName = "Test User",
                Password = "Password@123"
            };

            _userManagerMock
                .Setup(um => um.CreateAsync(It.IsAny<ApplicationUser>(), registerModel.Password))
                .ReturnsAsync(IdentityResult.Success);

            // Act
            var result = await _controller.Register(registerModel);

            // Assert
            var okResult = result.Should().BeOfType<OkObjectResult>().Subject;
            var json = System.Text.Json.JsonSerializer.Serialize(okResult.Value);
            var dict = System.Text.Json.JsonSerializer.Deserialize<Dictionary<string, string>>(json);

            dict.Should().ContainKey("message");
            dict["message"].Should().Be("User Created");
        }


        [Fact]
        public async Task Register_ShouldReturnBadRequest_WhenCreationFails()
        {
            // Arrange
            var registerModel = new RegisterModel
            {
                Username = "testuser",
                Email = "test@example.com",
                FullName = "Test User",
                Password = "Password@123"
            };

            var identityError = new IdentityError { Code = "DuplicateUserName", Description = "Username already taken." };
            var identityResult = IdentityResult.Failed(identityError);

            _userManagerMock
                .Setup(um => um.CreateAsync(It.IsAny<ApplicationUser>(), registerModel.Password))
                .ReturnsAsync(identityResult);

            // Act
            var result = await _controller.Register(registerModel);

            // Assert
            var badRequest = result.Should().BeOfType<BadRequestObjectResult>().Subject;
            var errors = badRequest.Value.Should().BeAssignableTo<IEnumerable<IdentityError>>().Subject;
            errors.Should().ContainSingle(e => e.Code == "DuplicateUserName");
        }

        [Fact]
        public async Task Login_ShouldReturnToken_WhenCredentialsValid()
        {
            // Arrange
            var loginModel = new LoginModel
            {
                Username = "testuser",
                Password = "Password@123"
            };

            var user = new ApplicationUser { UserName = loginModel.Username };

            _userManagerMock.Setup(um => um.FindByNameAsync(loginModel.Username)).ReturnsAsync(user);
            _userManagerMock.Setup(um => um.CheckPasswordAsync(user, loginModel.Password)).ReturnsAsync(true);
            _userManagerMock.Setup(um => um.GetRolesAsync(user)).ReturnsAsync(new List<string> { "Admin" });

            // Act
            var result = await _controller.Login(loginModel);

            // Assert
            var okResult = result.Should().BeOfType<OkObjectResult>().Subject;
            var json = System.Text.Json.JsonSerializer.Serialize(okResult.Value);
            var dict = System.Text.Json.JsonSerializer.Deserialize<Dictionary<string, object>>(json);

            dict.Should().ContainKey("token");
            dict["token"].ToString().Should().NotBeNullOrWhiteSpace();
        }

        [Fact]
        public async Task Login_ShouldReturnUnauthorized_WhenInvalidCredentials()
        {
            // Arrange
            var loginModel = new LoginModel
            {
                Username = "invaliduser",
                Password = "wrongpassword"
            };

            _userManagerMock.Setup(um => um.FindByNameAsync(loginModel.Username)).ReturnsAsync((ApplicationUser?)null);

            // Act
            var result = await _controller.Login(loginModel);

            // Assert
            result.Should().BeOfType<UnauthorizedResult>();
        }
    }
}
