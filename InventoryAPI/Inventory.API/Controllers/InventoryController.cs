using InventoryAPI.Data;
using InventoryAPI.Dtos;
using InventoryAPI.Models;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InventoryAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [EnableCors("AllowFrontendOrigin")]
    public class InventoryController : ControllerBase
    {
        private readonly AppDbContext _context;

        public InventoryController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetInventory([FromQuery] int? categoryId, [FromQuery] int page = 1, [FromQuery] int size = 10)
        {
            var query = _context.InventoryItems
                .Include(i => i.Category)  // join category
                .AsQueryable();

            // Optional category filtering
            if (categoryId.HasValue && categoryId.Value > 0)
            {
                query = query.Where(i => i.CategoryId == categoryId.Value);
            }

            // Get total count before paging
            var total = await query.CountAsync();

            // Apply paging
            var items = await query
                .Skip((page - 1) * size)
                .Take(size)
                .Select(i => new InventoryItemDto
                {
                    Id = i.Id,
                    Name = i.Name,
                    Quantity = i.Quantity,
                    Price = i.Price,
                    CategoryId = i.CategoryId,
                    CategoryName = i.Category != null ? i.Category.Name : ""
                })
                .ToListAsync();

            return Ok(new InventoryResponseDto
            {
                Items = items,
                Total = total
            });
        }


        [HttpGet("{id}")]
        public async Task<ActionResult<InventoryItemDto>> GetItem(int id)
        {
            var item = await _context.InventoryItems
                .Include(i => i.Category)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (item == null)
            {
                return NotFound();
            }

            var dto = new InventoryItemDto
            {
                Id = item.Id,
                Name = item.Name,
                Quantity = item.Quantity,
                Price = item.Price,
                CategoryId = item.CategoryId,
                CategoryName = item.Category != null ? item.Category.Name : ""
            };
            return dto;
        }

        [HttpPost]
        public async Task<ActionResult<InventoryItemDto>> addItem(InventoryItemDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var item = new InventoryItem
            {
                Name = dto.Name,
                Quantity = dto.Quantity,
                Price = dto.Price,
                CategoryId = dto.CategoryId
            };

            _context.InventoryItems.Add(item);            // Add to context
            await _context.SaveChangesAsync();            // Save to DB

            // Load category name for DTO response (after saving to get Id)
            var category = await _context.Categories.FindAsync(dto.CategoryId);

            var resultDto = new InventoryItemDto
            {
                Id = item.Id,
                Name = item.Name,
                Quantity = item.Quantity,
                Price = item.Price,
                CategoryId = item.CategoryId,
                CategoryName = category?.Name ?? ""
            };

            return CreatedAtAction(nameof(GetItem), new { id = item.Id }, resultDto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateItem(int id, InventoryItemDto dto)
        {
            if (id != dto.Id)
                return BadRequest("ID mismatch");

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var item = await _context.InventoryItems.FindAsync(id);
            if (item == null)
                return NotFound();

            item.Name = dto.Name;
            item.Quantity = dto.Quantity;
            item.Price = dto.Price;
            item.CategoryId = dto.CategoryId;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteItem(int id)
        {
            var item = await _context.InventoryItems.FindAsync(id);
            if (item == null) return NotFound();

            _context.InventoryItems.Remove(item);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("categories")]
        public async Task<ActionResult<IEnumerable<string>>> GetCategories()
        {
            return await _context.Categories
                .OrderBy(c => c.Name)
                .Select(c => c.Name)
                .ToListAsync();
        }

        [HttpGet("category-summary")]
        public async Task<IActionResult> GetCategorySummary()
        {
            var summary = await _context.Categories
                .Select(c => new
                {
                    category = c.Name,
                    count = c.Items.Count()
                })
                .ToListAsync();
            return Ok(summary);
        }

        [HttpGet("dashboard-summary")]
        public async Task<IActionResult> GetDashboardSummary()
       {
            var totalItems = await _context.InventoryItems.CountAsync();
            var lowStock = await _context.InventoryItems.CountAsync(i => i.Quantity < 5); // or < 10, your call

            return Ok(new
            {
                totalItems,
                lowStock
            });
        }
    }
}
