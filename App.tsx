import { useState, useMemo, useEffect } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { CategoryFilter } from "./components/CategoryFilter";
import { ProductGrid } from "./components/ProductGrid";
import { Cart } from "./components/Cart";
import { ProductDetail } from "./components/ProductDetail";
import { AuthDialog } from "./components/AuthDialog";
import { Footer } from "./components/Footer";
import { products, categories } from "./data/products";
import { Product, CartItem } from "./types/product";
import { toast, Toaster } from "sonner@2.0.3";
import { supabase } from "./utils/supabase/client";

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All Products");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [user, setUser] = useState<{ id: string; email: string; name: string; accessToken: string } | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (session && !error) {
        setUser({
          id: session.user.id,
          email: session.user.email || "",
          name: session.user.user_metadata?.name || "",
          accessToken: session.access_token,
        });
      }
    };

    checkSession();
  }, []);

  // Filter products based on category and search
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All Products" || product.category === selectedCategory;
      const matchesSearch =
        searchQuery === "" ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Add item to cart
  const handleAddToCart = (product: Product, color?: string) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);
      
      if (existingItem) {
        toast.success("Quantity updated in cart!");
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        toast.success("Added to cart!");
        return [
          ...prevItems,
          { ...product, quantity: 1, selectedColor: color },
        ];
      }
    });
  };

  // Update item quantity
  const handleUpdateQuantity = (id: string, quantity: number) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  // Remove item from cart
  const handleRemoveItem = (id: string) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
    toast.success("Removed from cart");
  };

  // Calculate total cart items count
  const cartItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Handle authentication success
  const handleAuthSuccess = (userData: { id: string; email: string; name: string; accessToken: string }) => {
    setUser(userData);
    toast.success(`Welcome back, ${userData.name || userData.email}!`);
  };

  // Handle sign out
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    toast.success("Signed out successfully");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Toaster position="top-center" richColors />
      
      <Header
        cartItemsCount={cartItemsCount}
        onCartClick={() => setIsCartOpen(true)}
        onSearch={setSearchQuery}
        user={user}
        onAuthClick={() => setIsAuthDialogOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        <Hero />

        <div className="container mx-auto px-4 py-12">
          <div className="mb-8">
            <h2 className="text-3xl mb-2">Shop All Products</h2>
            <p className="text-gray-600">
              Browse our selection of premium tech products
            </p>
          </div>

          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />

          {searchQuery && (
            <div className="mb-6">
              <p className="text-gray-600">
                Showing results for "<span className="text-gray-900">{searchQuery}</span>"
              </p>
            </div>
          )}

          <ProductGrid
            products={filteredProducts}
            onAddToCart={handleAddToCart}
            onProductClick={setSelectedProduct}
          />
        </div>
      </main>

      <Footer />

      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
      />

      <ProductDetail
        product={selectedProduct}
        isOpen={selectedProduct !== null}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <AuthDialog
        isOpen={isAuthDialogOpen}
        onClose={() => setIsAuthDialogOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
