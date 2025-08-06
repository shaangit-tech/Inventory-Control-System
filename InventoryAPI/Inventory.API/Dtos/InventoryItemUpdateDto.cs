using System.ComponentModel.DataAnnotations;

namespace InventoryAPI.Dtos
{
    public class InventoryItemUpdateDto
    {
        [Required]
        public int Id { get; set; }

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
