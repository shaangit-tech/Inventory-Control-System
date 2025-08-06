namespace BackendAdmin.Models
{
    public class UserViewModel
    {
        public string Id { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public List<string> Roles { get; set; } = new();
        public string SelectedRole { get; set; } // For dropdown
    }
}
