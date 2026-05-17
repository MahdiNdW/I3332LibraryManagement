using System.Security.Claims;
using LibraryManagementApi.Models;
using LibraryManagementApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryManagementApi.Controllers
{
    [Route("api/borrow")]
    [ApiController]
    [Authorize]
    public class BorrowController : ControllerBase
    {
        private readonly BookService _bookService;
        private readonly BorrowService _borrowService;

        public BorrowController(BookService bookService, BorrowService borrowService)
        {
            _bookService = bookService;
            _borrowService = borrowService;
        }

        [HttpPost("{bookId}")]
        public async Task<ActionResult> BorrowBook(string bookId)
        {
            var userId = GetUserId();

            var book = await _bookService.GetByIdAsync(bookId);

            if (book == null)
            {
                return NotFound("Book not found.");
            }

            if (book.AvailableCopies <= 0)
            {
                return BadRequest("Book not available.");
            }

            var alreadyBorrowed = await _borrowService.AlreadyBorrowedAsync(userId, bookId);

            if (alreadyBorrowed)
            {
                return BadRequest("You already borrowed this book.");
            }

            var borrowRecord = new BorrowRecord
            {
                UserId = userId,
                BookId = bookId,
                BorrowDate = DateTime.UtcNow,
                DueDate = DateTime.UtcNow.AddDays(14),
                Status = "Borrowed"
            };

            await _borrowService.CreateAsync(borrowRecord);
            await _bookService.DecreaseAvailableCopiesAsync(bookId);

            return Ok(borrowRecord);
        }

        [HttpPut("{id}/return")]
        public async Task<ActionResult> ReturnBook(string id)
        {
            var userId = GetUserId();

            var borrowRecord = await _borrowService.GetByIdAsync(id);

            if (borrowRecord == null)
            {
                return NotFound("Borrow record not found.");
            }

            if (borrowRecord.UserId != userId && !User.IsInRole("Admin"))
            {
                return Forbid();
            }

            if (borrowRecord.Status == "Returned")
            {
                return BadRequest("Book already returned.");
            }

            borrowRecord.ReturnDate = DateTime.UtcNow;
            borrowRecord.Status = "Returned";

            await _borrowService.UpdateAsync(id, borrowRecord);
            await _bookService.IncreaseAvailableCopiesAsync(borrowRecord.BookId);

            return Ok("Book returned successfully.");
        }

        [HttpGet("my-books")]
        public async Task<ActionResult<IEnumerable<BorrowRecord>>> GetMyBorrowedBooks()
        {
            var userId = GetUserId();

            await _borrowService.UpdateOverdueRecordsAsync();

            var records = await _borrowService.GetByUserIdAsync(userId);

            return Ok(records);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("all")]
        public async Task<ActionResult<IEnumerable<BorrowRecord>>> GetAllBorrowedBooks()
        {
            await _borrowService.UpdateOverdueRecordsAsync();

            var records = await _borrowService.GetAllAsync();

            return Ok(records);
        }

        private string GetUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        }
    }
}