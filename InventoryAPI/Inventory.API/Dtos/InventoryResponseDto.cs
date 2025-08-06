namespace InventoryAPI.Dtos
{
    public class InventoryResponseDto
    {
        public int Total { get; set; }
        public List<InventoryItemDto> Items { get; set; }
    }
}
