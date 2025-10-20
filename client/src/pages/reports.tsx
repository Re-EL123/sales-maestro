import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign, 
  TrendingUp, 
  Package, 
  Download,
  Calendar
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Sale, Product } from "@shared/schema";

interface SalesReport {
  totalRevenue: string;
  totalSales: number;
  averageOrderValue: string;
  topProducts: Array<{
    productId: number;
    productName: string;
    quantitySold: number;
    revenue: string;
  }>;
}

interface RevenueByDate {
  date: string;
  revenue: string;
  salesCount: number;
}

export default function Reports() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [dateRange, setDateRange] = useState<"today" | "week" | "month">("week");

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

  const { data: salesReport, isLoading: salesLoading } = useQuery<SalesReport>({
    queryKey: ["/api/reports/sales", dateRange],
    enabled: isAuthenticated,
  });

  const { data: revenueData, isLoading: revenueLoading } = useQuery<RevenueByDate[]>({
    queryKey: ["/api/reports/revenue", dateRange],
    enabled: isAuthenticated,
  });

  const { data: recentSales, isLoading: recentSalesLoading } = useQuery<Sale[]>({
    queryKey: ["/api/sales"],
    enabled: isAuthenticated,
  });

  if (authLoading) {
    return null;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Reports</h1>
          <p className="text-muted-foreground">Business insights and analytics</p>
        </div>
        <Button variant="outline" data-testid="button-export-report">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <Calendar className="h-5 w-5 text-muted-foreground" />
        <div className="flex gap-2">
          <Button
            variant={dateRange === "today" ? "default" : "outline"}
            size="sm"
            onClick={() => setDateRange("today")}
            data-testid="button-range-today"
          >
            Today
          </Button>
          <Button
            variant={dateRange === "week" ? "default" : "outline"}
            size="sm"
            onClick={() => setDateRange("week")}
            data-testid="button-range-week"
          >
            This Week
          </Button>
          <Button
            variant={dateRange === "month" ? "default" : "outline"}
            size="sm"
            onClick={() => setDateRange("month")}
            data-testid="button-range-month"
          >
            This Month
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-1/10 text-chart-1">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>
            {salesLoading ? (
              <Skeleton className="h-10 w-32" />
            ) : (
              <div className="space-y-1">
                <p className="text-3xl font-bold font-mono" data-testid="stat-total-revenue">
                  ${salesReport?.totalRevenue || "0.00"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Total Sales</p>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-2/10 text-chart-2">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
            {salesLoading ? (
              <Skeleton className="h-10 w-24" />
            ) : (
              <div className="space-y-1">
                <p className="text-3xl font-bold font-mono" data-testid="stat-total-sales">
                  {salesReport?.totalSales || 0}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Avg. Order Value</p>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-3/10 text-chart-3">
                <Package className="h-5 w-5" />
              </div>
            </div>
            {salesLoading ? (
              <Skeleton className="h-10 w-32" />
            ) : (
              <div className="space-y-1">
                <p className="text-3xl font-bold font-mono" data-testid="stat-avg-order">
                  ${salesReport?.averageOrderValue || "0.00"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="top-products">
        <TabsList>
          <TabsTrigger value="top-products" data-testid="tab-top-products">
            Top Products
          </TabsTrigger>
          <TabsTrigger value="revenue-trend" data-testid="tab-revenue-trend">
            Revenue Trend
          </TabsTrigger>
          <TabsTrigger value="recent-sales" data-testid="tab-recent-sales">
            Recent Sales
          </TabsTrigger>
        </TabsList>

        <TabsContent value="top-products" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Best Selling Products</CardTitle>
            </CardHeader>
            <CardContent>
              {salesLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Rank</TableHead>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Quantity Sold</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {salesReport?.topProducts?.map((product, index) => (
                      <TableRow key={product.productId}>
                        <TableCell>
                          <Badge variant={index === 0 ? "default" : "secondary"}>
                            #{index + 1}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">{product.productName}</TableCell>
                        <TableCell className="font-mono">{product.quantitySold}</TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          ${product.revenue}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {salesReport?.topProducts?.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p>No sales data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue-trend" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Date</CardTitle>
            </CardHeader>
            <CardContent>
              {revenueLoading ? (
                <div className="space-y-4">
                  {[...Array(7)].map((_, i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Sales Count</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {revenueData?.map((day) => (
                      <TableRow key={day.date}>
                        <TableCell className="font-medium">
                          {new Date(day.date).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="font-mono">{day.salesCount}</TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          ${day.revenue}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {revenueData?.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <DollarSign className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p>No revenue data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent-sales" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Transaction History</CardTitle>
            </CardHeader>
            <CardContent>
              {recentSalesLoading ? (
                <div className="space-y-4">
                  {[...Array(10)].map((_, i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Payment Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentSales?.slice(0, 20).map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell className="font-mono text-sm">
                          {sale.transactionNumber}
                        </TableCell>
                        <TableCell>
                          {new Date(sale.createdAt!).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{sale.paymentMethod}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={sale.paymentStatus === "completed" ? "secondary" : "outline"}>
                            {sale.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          ${sale.total}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {recentSales?.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <TrendingUp className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p>No transactions yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
