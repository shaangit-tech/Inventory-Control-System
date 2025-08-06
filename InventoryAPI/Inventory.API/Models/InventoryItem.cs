namespace InventoryAPI.Models
{
    public class InventoryItem
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal Price { get; set; }

        // Foreign key relationship
        public int CategoryId { get; set; }
        public Category? Category { get; set; }
    }
}
