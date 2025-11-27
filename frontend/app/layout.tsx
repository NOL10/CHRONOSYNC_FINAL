'use client';
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./context/auth_context";
import Link from "next/link";
import { useAuth } from "./context/auth_context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-gray-50`}>
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            <header className="bg-white shadow-sm">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex justify-between items-center">
                  <h1 className="text-xl font-bold text-gray-900">Chro</h1>
                  <NavBar />
                </div>
              </div>
            </header>
            <main className="flex-grow">
              {children}
            </main>
            <footer className="bg-white border-t border-gray-200 mt-8">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <p className="text-center text-gray-500 text-sm">
                  © {new Date().getFullYear()} Chro. All rights reserved.
                </p>
              </div>
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

function NavBar() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <nav className="space-x-4">
      <Link href="/" className="text-gray-700 hover:text-indigo-600">Home</Link>
      {user ? (
        <>
          <span className="text-gray-700">Welcome, {user.username}</span>
          <button 
            onClick={() => logout()}
            className="text-gray-700 hover:text-indigo-600"
          >
            Logout
          </button>
        </>
      ) : (
        <>
          <Link href="/auth/login" className="text-gray-700 hover:text-indigo-600">
            Login
          </Link>
          <Link 
            href="/auth/register" 
            className="text-white bg-indigo-600 px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            Sign up
          </Link>
        </>
      )}
    </nav>
  );
}