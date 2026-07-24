namespace marcelo.api.Models;

public class RegistroPressao
{
    public int Id { get; set; }
    public string NomePaciente { get; set; } = null!;
    public int PressaoMaxima { get; set; }
    public int PressaoMinima { get; set; }
    public string Classificacao { get; set; } = string.Empty;
    public DateTime DataRegistro { get; set; } = DateTime.Now;
}