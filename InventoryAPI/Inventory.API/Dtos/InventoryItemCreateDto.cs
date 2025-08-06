using System.ComponentModel.DataAnnotations;

namespace InventoryAPI.Dtos
{
    public class InventoryItemCreateDto
    {
        [Required]
        public string Name { get; set; } = "";

        [Range(0, int.MaxValue)]
        public int Quantity { get; set; }

        [Range(0, 1000000)]
        public decimal Price { get; set; }

        [Required]
        public int CategoryId { get; set; }
    }
}
