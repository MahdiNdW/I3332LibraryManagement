using LibraryManagementApi.DTOs;
using LibraryManagementApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace LibraryManagementApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        var result = await _authService.RegisterAsync(dto);

        if (!result)
        {
            return BadRequest(new { message = "Email already exists" });
        }

        // Auto-login after register — return token + user
        var loginDto = new LoginDto { Email = dto.Email, Password = dto.Password };
        var loginResult = await _authService.LoginWithUserAsync(loginDto);

        if (loginResult == null)
            return Ok(new { message = "Registration successful" });

        return Ok(new
        {
            token = loginResult.Token,
            user = new
            {
                id = loginResult.User.Id,
                name = loginResult.User.Name,
                email = loginResult.User.Email,
                role = loginResult.User.Role
            }
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var result = await _authService.LoginWithUserAsync(dto);

        if (result == null)
        {
            return Unauthorized(new { message = "Invalid email or password" });
        }

        return Ok(new
        {
            token = result.Token,
            user = new
            {
                id = result.User.Id,
                name = result.User.Name,
                email = result.User.Email,
                role = result.User.Role
            }
        });
    }
}