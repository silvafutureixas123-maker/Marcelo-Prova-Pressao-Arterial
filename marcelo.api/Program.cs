using Microsoft.EntityFrameworkCore;
using marcelo.api.Data;
using marcelo.api.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDataContext>();
builder.Services.AddCors(options => 
    options.AddPolicy("AcessoLivre", policy => 
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()));

var app = builder.Build();
app.UseCors("AcessoLivre");

string CalcularClassificacao(int max, int min)
{
    if (max >= 140 || min >= 90) return "Hipertensão Estágio 2";
    if ((max >= 130 && max <= 139) || (min >= 80 && min <= 89)) return "Hipertensão Estágio 1";
    if (max >= 120 && max <= 129 && min < 80) return "Elevada";
    return "Normal";
}

app.MapPost("/api/pressao/cadastrar", async (RegistroPressao entrada, AppDataContext ctx) =>
{
    var existe = await ctx.RegistrosPressao.AnyAsync(r => r.NomePaciente.ToLower() == entrada.NomePaciente.ToLower());
    if (existe) return Results.BadRequest(new { mensagem = "Paciente já cadastrado." });

    entrada.Classificacao = CalcularClassificacao(entrada.PressaoMaxima, entrada.PressaoMinima);
    entrada.DataRegistro = DateTime.Now;

    ctx.RegistrosPressao.Add(entrada);
    await ctx.SaveChangesAsync();

    return Results.Created($"/api/pressao/{entrada.Id}", entrada);
});

app.MapGet("/api/pressao/listar", async (AppDataContext ctx) => 
    Results.Ok(await ctx.RegistrosPressao.ToListAsync()));

app.MapGet("/api/pressao/listarporclassificacao/{classificacao}", async (string classificacao, AppDataContext ctx) =>
{
    var filtrados = await ctx.RegistrosPressao
        .Where(r => r.Classificacao.ToLower() == classificacao.ToLower())
        .ToListAsync();

    return Results.Ok(filtrados);
});

app.MapPut("/api/pressao/alterar/{id}", async (int id, RegistroPressao edicao, AppDataContext ctx) =>
{
    var registro = await ctx.RegistrosPressao.FindAsync(id);
    if (registro == null) return Results.NotFound(new { mensagem = "Registro não encontrado." });

    registro.PressaoMaxima = edicao.PressaoMaxima;
    registro.PressaoMinima = edicao.PressaoMinima;
    registro.Classificacao = CalcularClassificacao(edicao.PressaoMaxima, edicao.PressaoMinima);

    await ctx.SaveChangesAsync();
    return Results.Ok(registro);
});

app.Run();