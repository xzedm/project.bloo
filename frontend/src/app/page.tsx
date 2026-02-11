"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function HomePage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push("/feed");
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 dark:bg-gray-950">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo/Title */}
          <div className="mb-8">
            <h1 className="text-6xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              SupportApp
            </h1>
            <p className="text-xl text-gray-600">
              A safe space to share your feelings and support each other
            </p>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 my-16">
            <div className="p-6 bg-white rounded-lg shadow-sm hover:shadow-md transition">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-lg font-semibold mb-2">Safe & Anonymous</h3>
              <p className="text-gray-600">
                Share anonymously when you need privacy
              </p>
            </div>

            <div className="p-6 bg-white rounded-lg shadow-sm hover:shadow-md transition">
              <div className="text-4xl mb-4">❤️</div>
              <h3 className="text-lg font-semibold mb-2">
                Supportive Community
              </h3>
              <p className="text-gray-600">
                Connect with people who understand
              </p>
            </div>

            <div className="p-6 bg-white rounded-lg shadow-sm hover:shadow-md transition">
              <div className="text-4xl mb-4">😊</div>
              <h3 className="text-lg font-semibold mb-2">Track Your Mood</h3>
              <p className="text-gray-600">
                Express how you feel with mood tags
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-4 justify-center">
            <Button asChild size="lg" className="text-lg px-8">
              <Link href="/register">Get Started</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="text-lg px-8 text-black hover:text-black "
            >
              <Link href="/login">Login</Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
            <div>
              <div className="text-3xl font-bold text-blue-600">Safe</div>
              <div className="text-gray-600">Moderated</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600">Positive</div>
              <div className="text-gray-600">Community</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-pink-600">24/7</div>
              <div className="text-gray-600">Support</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
