using Microsoft.EntityFrameworkCore;
using marcelo.api.Models;

namespace marcelo.api.Data;

public class AppDataContext : DbContext
{
    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        optionsBuilder.UseSqlite("Data Source=marcelo_silva_pressao.db");
    }

    public DbSet<RegistroPressao> RegistrosPressao { get; set; } = null!;
}
