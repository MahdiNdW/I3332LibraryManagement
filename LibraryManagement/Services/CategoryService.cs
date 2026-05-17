using LibraryManagementApi.Helpers;
using LibraryManagementApi.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace LibraryManagementApi.Services;

public class CategoryService
{
    private readonly IMongoCollection<Category> _categories;

    public CategoryService(IOptions<MongoDbSettings> mongoSettings)
    {
        var client = new MongoClient(mongoSettings.Value.ConnectionString);
        var database = client.GetDatabase(mongoSettings.Value.DatabaseName);

        _categories = database.GetCollection<Category>("Categories");
    }

    public async Task<List<Category>> GetAllAsync()
    {
        return await _categories.Find(_ => true).ToListAsync();
    }

    public async Task<Category?> GetByIdAsync(string id)
    {
        return await _categories.Find(c => c.Id == id).FirstOrDefaultAsync();
    }

    public async Task CreateAsync(Category category)
    {
        await _categories.InsertOneAsync(category);
    }

    public async Task DeleteAsync(string id)
    {
        await _categories.DeleteOneAsync(c => c.Id == id);
    }
}