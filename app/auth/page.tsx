"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useAuth } from "@/lib/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Sparkles,
  Lock,
  Mail,
  Phone,
  User,
  Eye,
  EyeOff,
  Shield,
} from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showOtpVerification, setShowOtpVerification] = useState(false);
  const [otp, setOtp] = useState("");
  const [lang, setLang] = useState("en");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const { login, signup, verifyOtp } = useAuth();

  useEffect(() => {
    // Check if user was redirected due to authentication error
    const wasRedirected = sessionStorage.getItem("auth_redirect");
    if (wasRedirected === "true") {
      toast.error("Your session has expired. Please login again.", {
        duration: 5000,
      });
      sessionStorage.removeItem("auth_redirect");
    }

    // Setup language tracking for manual overrides
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("pb_language") || "en";
      setLang(stored);
      const handler = (event: Event) => {
        const nextLang = (event as CustomEvent<string>).detail;
        if (nextLang) setLang(nextLang);
      };
      window.addEventListener("pb-language-change", handler);
      return () => window.removeEventListener("pb-language-change", handler);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // Special handling for phone number - allow digits and '+'
    if (name === "phone") {
      // Allow only digits and a single leading '+'
      let phoneValue = value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
      
      // Auto-prepend '+' if the user starts typing numbers without it
      if (phoneValue.length > 0 && !phoneValue.startsWith('+')) {
        phoneValue = '+' + phoneValue.replace(/\+/g, '');
      }

      setFormData({ ...formData, [name]: phoneValue });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const validatePhone = (phone: string): boolean => {
    // International phone format: starting with '+' followed by 7 to 15 digits
    const phoneRegex = /^\+\d{7,15}$/;
    return phoneRegex.test(phone);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isLogin) {
        await login({
          identifier: formData.email,
          password: formData.password,
        });
      } else {
        // Validate phone number before signup
        if (!validatePhone(formData.phone)) {
          toast.error(
            "Invalid phone number. Please enter a valid international mobile number starting with '+'",
            { duration: 5000 },
          );
          setIsLoading(false);
          return;
        }

        await signup({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          role: "admin",
        });
        // Show OTP verification screen after successful signup
        setShowOtpVerification(true);
      }
    } catch (error) {
      console.error("Auth error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await verifyOtp(formData.email, otp);
      // Reset form and show login
      setShowOtpVerification(false);
      setIsLogin(true);
      setFormData({ name: "", email: "", phone: "", password: "" });
      setOtp("");
    } catch (error) {
      console.error("OTP verification error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // If showing OTP verification, render that UI
  if (showOtpVerification) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-50/50 dark:from-black dark:via-gray-950 dark:to-black relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-20 w-72 h-72 bg-orange-200 dark:bg-orange-600/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-60 dark:opacity-40 animate-blob"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-orange-300 dark:bg-orange-500/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-60 dark:opacity-40 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-orange-200 dark:bg-orange-400/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-60 dark:opacity-40 animate-blob animation-delay-4000"></div>
        </div>

        <Card className="w-full max-w-md mx-4 p-8 bg-white/90 dark:bg-black/90 backdrop-blur-lg shadow-2xl border border-gray-200 dark:border-orange-600/30 relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
              <Image
                src="/probeauty-header.svg"
                alt="ProBeauty"
                width={64}
                height={64}
                className="w-16 h-16 object-contain"
              />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Verify Your Email
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-center">
              Enter the 6-digit code sent to {formData.email}
            </p>
          </div>

          <form onSubmit={handleOtpSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label
                htmlFor="otp"
                className="text-gray-700 dark:text-gray-300 font-medium"
              >
                Verification Code
              </Label>
              <Input
                id="otp"
                name="otp"
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="h-14 text-center text-2xl tracking-widest bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-[#1e1e1e] placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-[#FF6A00] focus:ring-[#FF6A00] rounded-xl"
                placeholder="000000"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="w-full h-12 bg-gradient-to-r from-[#FF6A00] to-[#E55A00] hover:from-[#E55A00] hover:to-[#CC5000] text-white font-semibold rounded-xl shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/40 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Verifying...</span>
                </div>
              ) : (
                <span>Verify Account</span>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setShowOtpVerification(false)}
              className="text-[#FF6A00] hover:text-[#E55A00] dark:text-[#FF6A00] dark:hover:text-[#FFA366] font-medium transition-colors"
            >
              Back to signup
            </button>
          </div>

          <div className="mt-6 flex items-center justify-center space-x-2 text-gray-500 dark:text-gray-400 text-xs">
            <Lock className="w-3 h-3" />
            <span>OTP valid for 10 minutes</span>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-50/50 dark:from-black dark:via-gray-950 dark:to-black relative overflow-hidden px-2 sm:px-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 sm:top-20 left-4 sm:left-20 w-48 h-48 sm:w-72 sm:h-72 bg-orange-200 dark:bg-orange-600/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-60 dark:opacity-40 animate-blob"></div>
        <div className="absolute top-20 sm:top-40 right-4 sm:right-20 w-48 h-48 sm:w-72 sm:h-72 bg-orange-300 dark:bg-orange-500/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-60 dark:opacity-40 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-48 h-48 sm:w-72 sm:h-72 bg-orange-200 dark:bg-orange-400/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-60 dark:opacity-40 animate-blob animation-delay-4000"></div>
      </div>

      <Card className="w-full max-w-md mx-3 sm:mx-4 p-4 sm:p-6 md:p-8 bg-white/90 dark:bg-black/90 backdrop-blur-lg shadow-2xl border border-gray-200 dark:border-orange-600/30 relative z-10">
        <div className="flex flex-col items-center mb-6 sm:mb-8">
          <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center mb-3 sm:mb-4">
            <Image
              src="/probeauty-header.png"
              alt="ProBeauty"
              width={64}
              height={64}
              className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 object-contain"
            />
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {isLogin ? "Welcome Back" : "Join ProBeauty"}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 text-center px-2">
            {isLogin
              ? "Admin portal - Sign in to manage your salon empire"
              : lang === "pt" ? (
                  <span className="notranslate">Crie sua conta de administrador para começar</span>
                ) : (
                  "Create your admin account to get started"
                )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          {!isLogin && (
            <div className="space-y-2">
              <Label
                htmlFor="name"
                className="text-sm sm:text-base text-gray-700 dark:text-gray-300 font-medium"
              >
                Full Name
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4 sm:w-5 sm:h-5" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  required={!isLogin}
                  value={formData.name}
                  onChange={handleChange}
                  className="!pl-12 sm:!pl-14 h-11 sm:h-12 text-sm sm:text-base bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-[#1e1e1e] placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-[#FF6A00] focus:ring-[#FF6A00] dark:focus:border-[#FF6A00] dark:focus:ring-[#FF6A00] rounded-xl"
                  placeholder="John Doe"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-sm sm:text-base text-gray-700 dark:text-gray-300 font-medium"
            >
              Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4 sm:w-5 sm:h-5" />
              <Input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="!pl-10 sm:!pl-12 h-11 sm:h-12 text-sm sm:text-base bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-[#1e1e1e] dark:text-[#1e1e1e] placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-[#FF6A00] focus:ring-[#FF6A00] dark:focus:border-[#FF6A00] dark:focus:ring-[#FF6A00] rounded-xl"
                placeholder="admin@probeauty.com"
              />
            </div>
          </div>

          {!isLogin && (
            <div className="space-y-2">
              <Label
                htmlFor="phone"
                className="text-sm sm:text-base text-gray-700 dark:text-gray-300 font-medium"
              >
                Phone Number
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4 sm:w-5 sm:h-5" />
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  required={!isLogin}
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength={16}
                  className="!pl-12 sm:!pl-14 h-11 sm:h-12 text-sm sm:text-base bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-[#1e1e1e] placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-[#FF6A00] focus:ring-[#FF6A00] dark:focus:border-[#FF6A00] dark:focus:ring-[#FF6A00] rounded-xl"
                  placeholder="+351912345678"
                />
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {lang === "pt" ? (
                  <span className="notranslate">Insira o número de telemóvel internacional (começando com +)</span>
                ) : (
                  "Enter international mobile number (starting with +)"
                )}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label
              htmlFor="password"
              className="text-sm sm:text-base text-gray-700 dark:text-gray-300 font-medium"
            >
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4 sm:w-5 sm:h-5" />
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={handleChange}
                className="!pl-10 sm:!pl-12 !pr-12 h-11 sm:h-12 text-sm sm:text-base bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-[#1e1e1e] placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-[#FF6A00] focus:ring-[#FF6A00] dark:focus:border-[#FF6A00] dark:focus:ring-[#FF6A00] rounded-xl"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
            </div>
          </div>



          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 sm:h-12 bg-gradient-to-r from-[#FF6A00] to-[#E55A00] hover:from-[#E55A00] hover:to-[#CC5000] text-white text-sm sm:text-base font-semibold rounded-xl shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/40 transition-all duration-200 transform hover:scale-[1.02] disabled:transform-none"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm sm:text-base">
                  {isLogin ? "Signing in..." : "Creating account..."}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="text-sm sm:text-base">
                  {isLogin ? "Sign In" : "Create Admin Account"}
                </span>
              </div>
            )}
          </Button>
        </form>

        <div className="mt-6 sm:mt-8 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm sm:text-base text-[#FF6A00] hover:text-[#E55A00] dark:text-[#FF6A00] dark:hover:text-[#FFA366] font-medium transition-colors"
          >
            {isLogin ? (
              <>
                Don't have an account?{" "}
                <span className="underline">Create admin account</span>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <span className="underline">Sign in</span>
              </>
            )}
          </button>
        </div>

        {/* Security badge */}
        <div className="mt-6 flex items-center justify-center space-x-2 text-gray-500 dark:text-gray-400 text-xs">
          <Lock className="w-3 h-3" />
          <span>Secured with admin-level authentication</span>
        </div>
      </Card>
    </div>
  );
}
