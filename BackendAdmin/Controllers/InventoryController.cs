using BackendAdmin.Models;
using InventoryAPI.Data;
using InventoryAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;
using System.Linq;

namespace BackendAdmin.Controllers
{
    [Authorize(Roles = "Admin")]
    public class InventoryController : Controller
    {
        private readonly AppDbContext _context;
        private const int PageSize = 5;

        public InventoryController(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index(string search = "", string sort = "name", string order = "asc", int page = 1)
        {
            var query = _context.InventoryItems
                .Include(i => i.Category)
                .AsQueryable();


            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(i =>
                    i.Name.Contains(search) ||
                    i.Category.Name.Contains(search));
            }

            // Apply sorting
            query = sort switch
            {
                "name" => (order == "desc" ? query.OrderByDescending(i => i.Name) : query.OrderBy(i => i.Name)),
                "quantity" => (order == "desc" ? query.OrderByDescending(i => i.Quantity) : query.OrderBy(i => i.Quantity)),
                "price" => (order == "desc" ? query.OrderByDescending(i => i.Price) : query.OrderBy(i => i.Price)),
                _ => query.OrderBy(i => i.Name)
            };

            var totalItems = await query.CountAsync();
            var items = await query
                .OrderBy(i => i.Name)
                .Skip((page - 1) * PageSize)
                .Take(PageSize)
                .ToListAsync();


            ViewBag.CurrentSearch = search;
            ViewBag.CurrentPage = page;
            ViewBag.TotalPages = (int)Math.Ceiling((double)totalItems / PageSize);
            ViewBag.Sort = sort;
            ViewBag.Order = order;

            return View(items);
        }

        public IActionResult Create()
        {
            var vm = new InventoryItemViewModel
            {
                Categories = _context.Categories
                    .Select(c => new SelectListItem { Value = c.Id.ToString(), Text = c.Name })
                    .ToList()
            };
            return View(vm);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(InventoryItemViewModel vm)
        {
            if (ModelState.IsValid)
            {
                var item = new InventoryItem
                {
                    Name = vm.Name,
                    Quantity = vm.Quantity,
                    Price = vm.Price,
                    CategoryId = vm.CategoryId,
                };

                _context.InventoryItems.Add(item);
                await _context.SaveChangesAsync();
                return RedirectToAction(nameof(Index));
            }

            // Repopulate dropdown if validation fails
            vm.Categories = _context.Categories
                .Select(c => new SelectListItem { Value = c.Id.ToString(), Text = c.Name })
                .ToList();

            return View(vm);
        }

        public async Task<IActionResult> Edit(int id)
        {
            var item = await _context.InventoryItems.FindAsync(id);
            if (item == null) return NotFound();

            var vm = new InventoryItemViewModel
            {
                Id = item.Id,
                Name = item.Name,
                Quantity = item.Quantity,
                Price = item.Price,
                CategoryId = item.CategoryId,
                Categories = _context.Categories
                    .Select(c => new SelectListItem { Value = c.Id.ToString(), Text = c.Name })
                    .ToList()
            };

            return View(vm);
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, InventoryItemViewModel vm)
        {
            if (id != vm.Id) return NotFound();

            if (ModelState.IsValid)
            {
                var item = await _context.InventoryItems.FindAsync(id);
                if (item == null) return NotFound();

                item.Name = vm.Name;
                item.Quantity = vm.Quantity;
                item.Price = vm.Price;
                item.CategoryId = vm.CategoryId;

                _context.InventoryItems.Update(item);
                await _context.SaveChangesAsync();
                return RedirectToAction(nameof(Index));
            }

            // Repopulate dropdown if needed
            vm.Categories = _context.Categories
                .Select(c => new SelectListItem { Value = c.Id.ToString(), Text = c.Name })
                .ToList();
            return View(vm);
        }


        public async Task<IActionResult> Delete(int id)
        {
            var item = await _context.InventoryItems
                .Include(i => i.Category)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (item == null) return NotFound();
            return View(item);
        }


        [HttpPost, ActionName("Delete")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteConfirmed(int id)
        {
            var item = await _context.InventoryItems.FindAsync(id);
            if (item != null)
            {
                _context.InventoryItems.Remove(item);
                await _context.SaveChangesAsync();
            }

            return RedirectToAction(nameof(Index));
        }

    }
}
