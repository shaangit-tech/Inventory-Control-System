using Microsoft.AspNetCore.Identity;

namespace InventoryAPI.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string? FullName { get; set; }
    }
}
