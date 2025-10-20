import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  DollarSign, 
  ShoppingBag, 
  Package, 
  TrendingUp, 
  AlertTriangle,
  Users
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import type { Product, Sale } from "@shared/schema";

interface DashboardStats {
  todayRevenue: string;
  todayTransactions: number;
  todayItemsSold: number;
  lowStockCount: number;
  totalCustomers: number;
  averageOrderValue: string;
}

interface RecentSale extends Sale {
  customerName?: string;
  itemCount: number;
}

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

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

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    enabled: isAuthenticated,
  });

  const { data: recentSales, isLoading: salesLoading } = useQuery<RecentSale[]>({
    queryKey: ["/api/dashboard/recent-sales"],
    enabled: isAuthenticated,
  });

  const { data: lowStockProducts, isLoading: lowStockLoading } = useQuery<Product[]>({
    queryKey: ["/api/dashboard/low-stock"],
    enabled: isAuthenticated,
  });

  const statCards = [
    {
      title: "Today's Revenue",
      value: stats?.todayRevenue || "$0.00",
      icon: DollarSign,
      iconBg: "bg-chart-1/10",
      iconColor: "text-chart-1",
      testId: "stat-revenue",
    },
    {
      title: "Transactions",
      value: stats?.todayTransactions || 0,
      icon: ShoppingBag,
      iconBg: "bg-chart-2/10",
      iconColor: "text-chart-2",
      testId: "stat-transactions",
    },
    {
      title: "Items Sold",
      value: stats?.todayItemsSold || 0,
      icon: Package,
      iconBg: "bg-chart-3/10",
      iconColor: "text-chart-3",
      testId: "stat-items-sold",
    },
    {
      title: "Average Order",
      value: stats?.averageOrderValue || "$0.00",
      icon: TrendingUp,
      iconBg: "bg-chart-4/10",
      iconColor: "text-chart-4",
      testId: "stat-avg-order",
    },
  ];

  if (authLoading) {
    return null;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your business overview.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="hover-elevate">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.iconBg} ${stat.iconColor}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
              {statsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <div className="space-y-1">
                  <p className="text-3xl font-bold font-mono" data-testid={stat.testId}>
                    {stat.value}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Recent Transactions</span>
              <Badge variant="secondary">{recentSales?.length || 0}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            ) : recentSales && recentSales.length > 0 ? (
              <div className="space-y-3">
                {recentSales.slice(0, 5).map((sale) => (
                  <div
                    key={sale.id}
                    className="flex items-center justify-between p-3 rounded-md hover-elevate border"
                    data-testid={`transaction-${sale.id}`}
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        {sale.transactionNumber}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {sale.customerName && (
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {sale.customerName}
                          </span>
                        )}
                        <span>{sale.itemCount} items</span>
                        <Badge variant="outline" className="text-xs">
                          {sale.paymentMethod}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold font-mono">${sale.total}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(sale.createdAt!).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <ShoppingBag className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">No transactions yet today</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-chart-3" />
                Low Stock Alerts
              </span>
              <Badge variant="destructive">{stats?.lowStockCount || 0}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : lowStockProducts && lowStockProducts.length > 0 ? (
              <div className="space-y-3">
                {lowStockProducts.slice(0, 5).map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 rounded-md hover-elevate border border-destructive/20"
                    data-testid={`low-stock-${product.id}`}
                  >
                    <div className="space-y-1 flex-1">
                      <p className="text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="destructive" className="text-xs">
                        {product.stock} left
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">All products are well stocked</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
