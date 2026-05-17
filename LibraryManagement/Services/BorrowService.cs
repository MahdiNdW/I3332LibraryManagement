using LibraryManagementApi.Helpers;
using LibraryManagementApi.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace LibraryManagementApi.Services
{
    public class BorrowService
    {
        private readonly IMongoCollection<BorrowRecord> _borrowRecords;

        public BorrowService(IOptions<MongoDbSettings> mongoDbSettings)
        {
            var client = new MongoClient(mongoDbSettings.Value.ConnectionString);
            var database = client.GetDatabase(mongoDbSettings.Value.DatabaseName);
            _borrowRecords = database.GetCollection<BorrowRecord>("BorrowRecords");
        }

        public async Task<List<BorrowRecord>> GetAllAsync()
        {
            return await _borrowRecords
                .Find(_ => true)
                .SortByDescending(br => br.BorrowDate)
                .ToListAsync();
        }

        public async Task<BorrowRecord?> GetByIdAsync(string id)
        {
            return await _borrowRecords
                .Find(br => br.Id == id)
                .FirstOrDefaultAsync();
        }

        public async Task<List<BorrowRecord>> GetByUserIdAsync(string userId)
        {
            return await _borrowRecords
                .Find(br => br.UserId == userId)
                .SortByDescending(br => br.BorrowDate)
                .ToListAsync();
        }

        public async Task<bool> AlreadyBorrowedAsync(string userId, string bookId)
        {
            return await _borrowRecords
                .Find(br =>
                    br.UserId == userId &&
                    br.BookId == bookId &&
                    br.Status == "Borrowed")
                .AnyAsync();
        }

        public async Task CreateAsync(BorrowRecord borrowRecord)
        {
            await _borrowRecords.InsertOneAsync(borrowRecord);
        }

        public async Task UpdateAsync(string id, BorrowRecord borrowRecord)
        {
            await _borrowRecords.ReplaceOneAsync(br => br.Id == id, borrowRecord);
        }

        public async Task UpdateOverdueRecordsAsync()
        {
            var overdueRecords = await _borrowRecords
                .Find(br =>
                    br.Status == "Borrowed" &&
                    br.ReturnDate == null &&
                    br.DueDate < DateTime.UtcNow)
                .ToListAsync();

            foreach (var record in overdueRecords)
            {
                record.Status = "Overdue";
                await UpdateAsync(record.Id!, record);
            }
        }
    }
}