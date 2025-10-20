import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  Search, 
  CreditCard,
  Wallet,
  Smartphone,
  Check
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { Product, Service, Customer } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

interface CartItem {
  type: "product" | "service";
  id: number;
  name: string;
  price: string;
  quantity: number;
}

export default function Sales() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("cash");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: isAuthenticated,
  });

  const { data: services, isLoading: servicesLoading } = useQuery<Service[]>({
    queryKey: ["/api/services"],
    enabled: isAuthenticated,
  });

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
    enabled: isAuthenticated,
  });

  const completeSaleMutation = useMutation({
    mutationFn: async (data: { cart: CartItem[]; customerId?: number; paymentMethod: string }) => {
      return await apiRequest("POST", "/api/sales", data);
    },
    onSuccess: () => {
      toast({
        title: "Sale Completed",
        description: "Transaction processed successfully",
      });
      setCart([]);
      setSelectedCustomer("");
      setPaymentMethod("cash");
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to complete sale",
        variant: "destructive",
      });
    },
  });

  const addToCart = (item: Product | Service, type: "product" | "service") => {
    const existingItem = cart.find(
      (cartItem) => cartItem.id === item.id && cartItem.type === type
    );

    if (existingItem) {
      setCart(
        cart.map((cartItem) =>
          cartItem.id === item.id && cartItem.type === type
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      );
    } else {
      setCart([
        ...cart,
        {
          type,
          id: item.id!,
          name: item.name,
          price: item.price,
          quantity: 1,
        },
      ]);
    }
  };

  const updateQuantity = (id: number, type: "product" | "service", change: number) => {
    setCart(
      cart
        .map((item) =>
          item.id === id && item.type === type
            ? { ...item, quantity: Math.max(0, item.quantity + change) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: number, type: "product" | "service") => {
    setCart(cart.filter((item) => !(item.id === id && item.type === type)));
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const tax = subtotal * 0.1; // 10% tax
    return subtotal + tax;
  };

  const handleCompleteSale = () => {
    if (cart.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add items to cart before completing sale",
        variant: "destructive",
      });
      return;
    }

    completeSaleMutation.mutate({
      cart,
      customerId: selectedCustomer ? parseInt(selectedCustomer) : undefined,
      paymentMethod,
    });
  };

  const filteredProducts = products?.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredServices = services?.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (authLoading) {
    return null;
  }

  return (
    <div className="h-screen flex flex-col">
      <div className="p-6 border-b">
        <h1 className="text-3xl font-bold mb-2">Sales</h1>
        <p className="text-muted-foreground">Process transactions and manage sales</p>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 p-6 overflow-auto">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search products or services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11"
                data-testid="input-search-items"
              />
            </div>
          </div>

          <Tabs defaultValue="products">
            <TabsList className="mb-6">
              <TabsTrigger value="products" data-testid="tab-products">
                Products
              </TabsTrigger>
              <TabsTrigger value="services" data-testid="tab-services">
                Services
              </TabsTrigger>
            </TabsList>

            <TabsContent value="products">
              {productsLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : filteredProducts && filteredProducts.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <Card
                      key={product.id}
                      className="hover-elevate cursor-pointer"
                      onClick={() => addToCart(product, "product")}
                      data-testid={`product-card-${product.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <p className="font-semibold mb-1">{product.name}</p>
                            <p className="text-xs text-muted-foreground mb-2">SKU: {product.sku}</p>
                          </div>
                          <Badge variant={product.stock > (product.lowStockThreshold || 10) ? "secondary" : "destructive"}>
                            Stock: {product.stock}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold font-mono">${product.price}</span>
                          <Button size="sm" data-testid={`button-add-product-${product.id}`}>
                            <Plus className="h-4 w-4 mr-1" />
                            Add
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p>No products found</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="services">
              {servicesLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : filteredServices && filteredServices.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredServices.map((service) => (
                    <Card
                      key={service.id}
                      className="hover-elevate cursor-pointer"
                      onClick={() => addToCart(service, "service")}
                      data-testid={`service-card-${service.id}`}
                    >
                      <CardContent className="p-4">
                        <p className="font-semibold mb-2">{service.name}</p>
                        {service.duration && (
                          <p className="text-xs text-muted-foreground mb-2">
                            Duration: {service.duration} min
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold font-mono">${service.price}</span>
                          <Button size="sm" data-testid={`button-add-service-${service.id}`}>
                            <Plus className="h-4 w-4 mr-1" />
                            Add
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p>No services found</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="w-96 border-l bg-card flex flex-col">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Current Sale
            </h2>
          </div>

          <ScrollArea className="flex-1 p-6">
            {cart.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p className="text-sm">Cart is empty</p>
                <p className="text-xs">Add items to start a sale</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="flex items-start gap-3 p-3 rounded-md border"
                    data-testid={`cart-item-${item.type}-${item.id}`}
                  >
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        ${item.price} × {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateQuantity(item.id, item.type, -1)}
                        data-testid={`button-decrease-${item.type}-${item.id}`}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center font-mono text-sm">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateQuantity(item.id, item.type, 1)}
                        data-testid={`button-increase-${item.type}-${item.id}`}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => removeFromCart(item.id, item.type)}
                        data-testid={`button-remove-${item.type}-${item.id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <div className="p-6 border-t space-y-4">
            <div>
              <Label htmlFor="customer" className="text-sm mb-2 block">
                Customer (Optional)
              </Label>
              <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                <SelectTrigger data-testid="select-customer">
                  <SelectValue placeholder="Walk-in customer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Walk-in customer</SelectItem>
                  {customers?.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id!.toString()}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm mb-2 block">Payment Method</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant={paymentMethod === "cash" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPaymentMethod("cash")}
                  data-testid="button-payment-cash"
                  className="flex-col h-auto py-3"
                >
                  <Wallet className="h-5 w-5 mb-1" />
                  <span className="text-xs">Cash</span>
                </Button>
                <Button
                  variant={paymentMethod === "card" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPaymentMethod("card")}
                  data-testid="button-payment-card"
                  className="flex-col h-auto py-3"
                >
                  <CreditCard className="h-5 w-5 mb-1" />
                  <span className="text-xs">Card</span>
                </Button>
                <Button
                  variant={paymentMethod === "digital_wallet" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPaymentMethod("digital_wallet")}
                  data-testid="button-payment-digital"
                  className="flex-col h-auto py-3"
                >
                  <Smartphone className="h-5 w-5 mb-1" />
                  <span className="text-xs">Digital</span>
                </Button>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-mono">${calculateSubtotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax (10%)</span>
                <span className="font-mono">${(calculateSubtotal() * 0.1).toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="font-mono" data-testid="text-total">
                  ${calculateTotal().toFixed(2)}
                </span>
              </div>
            </div>

            <Button
              className="w-full h-12 text-base"
              onClick={handleCompleteSale}
              disabled={cart.length === 0 || completeSaleMutation.isPending}
              data-testid="button-complete-sale"
            >
              {completeSaleMutation.isPending ? (
                "Processing..."
              ) : (
                <>
                  <Check className="h-5 w-5 mr-2" />
                  Complete Sale
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
