using LibraryManagementApi.Helpers;
using LibraryManagementApi.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace LibraryManagementApi.Services;

public class BookService
{
    private readonly IMongoCollection<Book> _books;

    public BookService(IOptions<MongoDbSettings> mongoSettings)
    {
        var client = new MongoClient(mongoSettings.Value.ConnectionString);
        var database = client.GetDatabase(mongoSettings.Value.DatabaseName);

        _books = database.GetCollection<Book>("Books");
    }

    public async Task<List<Book>> GetAllAsync()
    {
        return await _books.Find(_ => true).ToListAsync();
    }

    public async Task<Book?> GetByIdAsync(string id)
    {
        return await _books.Find(b => b.Id == id).FirstOrDefaultAsync();
    }

    public async Task CreateAsync(Book book)
    {
        await _books.InsertOneAsync(book);
    }

    public async Task UpdateAsync(string id, Book book)
    {
        book.Id = id;
        await _books.ReplaceOneAsync(b => b.Id == id, book);
    }

    public async Task DeleteAsync(string id)
    {
        await _books.DeleteOneAsync(b => b.Id == id);
    }

    public async Task DecreaseAvailableCopiesAsync(string id)
    {
        var book = await GetByIdAsync(id);

        if (book == null)
        {
            return;
        }

        if (book.AvailableCopies > 0)
        {
            book.AvailableCopies -= 1;
            await UpdateAsync(id, book);
        }
    }

    public async Task IncreaseAvailableCopiesAsync(string id)
    {
        var book = await GetByIdAsync(id);

        if (book == null)
        {
            return;
        }

        if (book.AvailableCopies < book.TotalCopies)
        {
            book.AvailableCopies += 1;
            await UpdateAsync(id, book);
        }
    }
}