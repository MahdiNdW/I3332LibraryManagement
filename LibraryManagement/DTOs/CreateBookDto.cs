namespace LibraryManagementApi.DTOs
{
    public class CreateBookDto
    {
        public string Title { get; set; } = string.Empty;

        public string Author { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public int CategoryId { get; set; }

        public string ISBN { get; set; } = string.Empty;

        public int TotalCopies { get; set; }
    }
}