<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    public function showLoginForm()
    {
        return view('auth.login');
    }

    // Xử lý login
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // Đăng nhập bằng session (cho Laravel app)
        if (Auth::attempt($credentials)) {
            $request->session()->regenerate();

            // Tạo JWT token (cho Node.js app)
            $user = Auth::user();

            try {
                $token = JWTAuth::fromUser($user);

                // Log để debug
                \Log::info('JWT Token created for user: ' . $user->email);
                \Log::info('Token: ' . substr($token, 0, 50) . '...');

                // Lưu token vào cookie
                $cookie = cookie(
                    'jwt_token',           // tên cookie
                    $token,                // giá trị
                    60 * 24 * 7,          // 7 ngày (phút)
                    '/',                   // path
                    null,                  // domain (null = current domain)
                    false,                 // secure (false cho localhost, true cho production HTTPS)
                    false,                 // httpOnly (false để có thể debug, nên true trong production)
                    false,                 // raw
                    'lax'                  // sameSite ('lax' cho phép cookie gửi qua redirect)
                );

                return redirect()
                    ->intended('/welcome')
                    ->withCookie($cookie);
            } catch (\Exception $e) {
                \Log::error('JWT Token creation failed: ' . $e->getMessage());
                return redirect('/welcome'); // Vẫn cho vào Laravel app
            }
        }

        return back()->withErrors([
            'email' => 'Thông tin đăng nhập không chính xác.',
        ])->withInput();
    }

    // Logout
    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        // Xóa JWT cookie
        $cookie = cookie()->forget('jwt_token');

        return redirect('/login')->withCookie($cookie);
    }

    // API endpoint để verify token (Node.js sẽ gọi)
    public function verifyToken(Request $request)
    {
        try {
            $token = $request->bearerToken() ?? $request->cookie('jwt_token');

            if (!$token) {
                return response()->json(['valid' => false], 401);
            }

            $user = JWTAuth::setToken($token)->authenticate();

            if (!$user) {
                return response()->json(['valid' => false], 401);
            }

            return response()->json([
                'valid' => true,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['valid' => false, 'error' => $e->getMessage()], 401);
        }
    }

    public function getUserInfo(Request $request)
    {
        try {
            $token = $request->bearerToken() ?? $request->cookie('jwt_token');

            if (!$token) {
                return response()->json(['error' => 'No token provided'], 401);
            }

            $user = JWTAuth::setToken($token)->authenticate();

            if (!$user) {
                return response()->json(['error' => 'Invalid token'], 401);
            }

            return response()->json([
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'created_at' => $user->created_at,
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 401);
        }
    }
}
