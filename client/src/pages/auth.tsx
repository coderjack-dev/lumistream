import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema, loginSchema, type InsertUser, type LoginCredentials } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { LogIn, UserPlus } from "lucide-react";

export default function Auth() {
  const [isSignup, setIsSignup] = useState(false);
  const { login, signup } = useAuth();
  const { toast } = useToast();

  const loginForm = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const signupForm = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
      fullName: "",
    },
  });

  const handleLogin = async (data: LoginCredentials) => {
    try {
      await login(data);
      toast({
        title: "Welcome back!",
        description: "You have been successfully logged in.",
      });
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    }
  };

  const handleSignup = async (data: InsertUser) => {
    try {
      await signup(data);
      toast({
        title: "Account created!",
        description: "Welcome to ProjectorPro!",
      });
    } catch (error: any) {
      toast({
        title: "Signup failed",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="fixed inset-0 z-40 px-6 py-8">
      <div className="max-w-md mx-auto">
        {/* App Header */}
        <div className="text-center mb-12 animate-slide-up">
          <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-xl shadow-lg flex items-center justify-center">
            <div className="relative">
              <div className="w-8 h-6 bg-gradient-to-r from-deep-purple to-electric-blue rounded-md"></div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-lime-green rounded-full"></div>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            {isSignup ? "Create Account" : "Welcome Back"}
          </h2>
          <p className="text-gray-300">
            {isSignup ? "Join the projection experience" : "Sign in to continue projecting"}
          </p>
        </div>

        {/* Form */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 animate-slide-up">
          {isSignup ? (
            <form onSubmit={signupForm.handleSubmit(handleSignup)} className="space-y-4">
              <div>
                <Label className="block text-sm font-medium text-gray-200 mb-2">Full Name</Label>
                <Input
                  {...signupForm.register("fullName")}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-bright-cyan focus:ring-2 focus:ring-bright-cyan/50 transition-all"
                />
                {signupForm.formState.errors.fullName && (
                  <p className="text-red-400 text-sm mt-1">{signupForm.formState.errors.fullName.message}</p>
                )}
              </div>
              
              <div>
                <Label className="block text-sm font-medium text-gray-200 mb-2">Username</Label>
                <Input
                  {...signupForm.register("username")}
                  placeholder="Choose a username"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-bright-cyan focus:ring-2 focus:ring-bright-cyan/50 transition-all"
                />
                {signupForm.formState.errors.username && (
                  <p className="text-red-400 text-sm mt-1">{signupForm.formState.errors.username.message}</p>
                )}
              </div>
              
              <div>
                <Label className="block text-sm font-medium text-gray-200 mb-2">Password</Label>
                <Input
                  type="password"
                  {...signupForm.register("password")}
                  placeholder="Create a secure password"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-bright-cyan focus:ring-2 focus:ring-bright-cyan/50 transition-all"
                />
                {signupForm.formState.errors.password && (
                  <p className="text-red-400 text-sm mt-1">{signupForm.formState.errors.password.message}</p>
                )}
              </div>
              
              <div>
                <Label className="block text-sm font-medium text-gray-200 mb-2">Confirm Password</Label>
                <Input
                  type="password"
                  {...signupForm.register("confirmPassword")}
                  placeholder="Confirm your password"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-bright-cyan focus:ring-2 focus:ring-bright-cyan/50 transition-all"
                />
                {signupForm.formState.errors.confirmPassword && (
                  <p className="text-red-400 text-sm mt-1">{signupForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={signupForm.formState.isSubmitting}
                className="w-full mt-6 py-3 bg-gradient-to-r from-lime-green to-bright-cyan text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Create Account
              </Button>
            </form>
          ) : (
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
              <div>
                <Label className="block text-sm font-medium text-gray-200 mb-2">Username</Label>
                <Input
                  {...loginForm.register("username")}
                  placeholder="Enter your username"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-bright-cyan focus:ring-2 focus:ring-bright-cyan/50 transition-all"
                />
                {loginForm.formState.errors.username && (
                  <p className="text-red-400 text-sm mt-1">{loginForm.formState.errors.username.message}</p>
                )}
              </div>
              
              <div>
                <Label className="block text-sm font-medium text-gray-200 mb-2">Password</Label>
                <Input
                  type="password"
                  {...loginForm.register("password")}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-bright-cyan focus:ring-2 focus:ring-bright-cyan/50 transition-all"
                />
                {loginForm.formState.errors.password && (
                  <p className="text-red-400 text-sm mt-1">{loginForm.formState.errors.password.message}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={loginForm.formState.isSubmitting}
                className="w-full mt-6 py-3 bg-gradient-to-r from-deep-purple to-electric-blue text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Sign In
              </Button>
            </form>
          )}

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsSignup(!isSignup)}
              className="text-bright-cyan hover:text-cyan-300 transition-colors"
            >
              {isSignup ? (
                <>Already have an account? <span className="font-semibold">Sign In</span></>
              ) : (
                <>Don't have an account? <span className="font-semibold">Sign Up</span></>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
