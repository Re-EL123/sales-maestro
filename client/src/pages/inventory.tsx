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
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Package, 
  Search, 
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Edit3
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Inventory() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adjustmentQuantity, setAdjustmentQuantity] = useState<string>("");
  const [adjustmentReason, setAdjustmentReason] = useState<string>("");
  const [adjustmentNotes, setAdjustmentNotes] = useState<string>("");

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

  const adjustInventoryMutation = useMutation({
    mutationFn: async (data: { productId: number; quantity: number; reason: string; notes: string }) => {
      return await apiRequest("POST", "/api/inventory/adjust", data);
    },
    onSuccess: () => {
      toast({
        title: "Inventory Adjusted",
        description: "Stock level updated successfully",
      });
      setIsAdjustDialogOpen(false);
      setSelectedProduct(null);
      setAdjustmentQuantity("");
      setAdjustmentReason("");
      setAdjustmentNotes("");
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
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
        description: "Failed to adjust inventory",
        variant: "destructive",
      });
    },
  });

  const handleAdjustClick = (product: Product) => {
    setSelectedProduct(product);
    setAdjustmentQuantity("");
    setAdjustmentReason("restock");
    setAdjustmentNotes("");
    setIsAdjustDialogOpen(true);
  };

  const handleSaveAdjustment = () => {
    if (!selectedProduct || !adjustmentQuantity) {
      toast({
        title: "Invalid Input",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    adjustInventoryMutation.mutate({
      productId: selectedProduct.id!,
      quantity: parseInt(adjustmentQuantity),
      reason: adjustmentReason,
      notes: adjustmentNotes,
    });
  };

  const filteredProducts = products?.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockProducts = products?.filter(
    (p) => p.stock <= (p.lowStockThreshold || 10)
  );

  const totalProducts = products?.length || 0;
  const totalStockValue = products?.reduce(
    (sum, p) => sum + parseFloat(p.price) * p.stock,
    0
  ) || 0;

  if (authLoading) {
    return null;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Inventory</h1>
        <p className="text-muted-foreground">Track and manage stock levels</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Total Products</p>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-1/10 text-chart-1">
                <Package className="h-5 w-5" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold font-mono" data-testid="stat-total-products">
                {totalProducts}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Stock Value</p>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-2/10 text-chart-2">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold font-mono" data-testid="stat-stock-value">
                ${totalStockValue.toFixed(2)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Low Stock Items</p>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-3/10 text-chart-3">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold font-mono" data-testid="stat-low-stock">
                {lowStockProducts?.length || 0}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-11"
            data-testid="input-search-inventory"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stock Levels</CardTitle>
        </CardHeader>
        <CardContent>
          {productsLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Product Name</TableHead>
                  <TableHead>Current Stock</TableHead>
                  <TableHead>Low Stock Alert</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts?.map((product) => {
                  const isLowStock = product.stock <= (product.lowStockThreshold || 10);
                  return (
                    <TableRow key={product.id} className={isLowStock ? "bg-destructive/5" : ""}>
                      <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold">{product.stock}</span>
                          {isLowStock && <AlertTriangle className="h-4 w-4 text-destructive" />}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {product.lowStockThreshold || 10}
                      </TableCell>
                      <TableCell>
                        <Badge variant={isLowStock ? "destructive" : "secondary"}>
                          {isLowStock ? "Low Stock" : "In Stock"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAdjustClick(product)}
                          data-testid={`button-adjust-${product.id}`}
                        >
                          <Edit3 className="h-4 w-4 mr-1" />
                          Adjust
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}

          {filteredProducts?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-16 w-16 mx-auto mb-4 opacity-20" />
              <p>No products found</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Inventory</DialogTitle>
            <DialogDescription>
              Update stock levels for {selectedProduct?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="mb-2 block">Current Stock</Label>
              <div className="p-3 rounded-md bg-muted">
                <span className="text-2xl font-bold font-mono">{selectedProduct?.stock}</span>
              </div>
            </div>

            <div>
              <Label htmlFor="quantity" className="mb-2 block">
                Adjustment Quantity *
              </Label>
              <Input
                id="quantity"
                type="number"
                value={adjustmentQuantity}
                onChange={(e) => setAdjustmentQuantity(e.target.value)}
                placeholder="Enter positive or negative number"
                data-testid="input-adjustment-quantity"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use positive numbers to add stock, negative to reduce
              </p>
            </div>

            <div>
              <Label htmlFor="reason" className="mb-2 block">
                Reason *
              </Label>
              <select
                id="reason"
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
                className="flex h-11 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                data-testid="select-adjustment-reason"
              >
                <option value="restock">Restock</option>
                <option value="sale">Sale</option>
                <option value="damage">Damage/Loss</option>
                <option value="correction">Correction</option>
                <option value="return">Return</option>
              </select>
            </div>

            <div>
              <Label htmlFor="notes" className="mb-2 block">
                Notes
              </Label>
              <Textarea
                id="notes"
                value={adjustmentNotes}
                onChange={(e) => setAdjustmentNotes(e.target.value)}
                placeholder="Optional notes about this adjustment"
                data-testid="input-adjustment-notes"
              />
            </div>

            {adjustmentQuantity && (
              <div className="p-4 rounded-md bg-muted">
                <p className="text-sm font-medium mb-1">New Stock Level</p>
                <p className="text-2xl font-bold font-mono">
                  {(selectedProduct?.stock || 0) + parseInt(adjustmentQuantity || "0")}
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAdjustDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveAdjustment}
              disabled={adjustInventoryMutation.isPending || !adjustmentQuantity}
              data-testid="button-save-adjustment"
            >
              {adjustInventoryMutation.isPending ? "Saving..." : "Save Adjustment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
