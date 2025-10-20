import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ShoppingCart, 
  BarChart3, 
  Package, 
  Users, 
  TrendingUp, 
  CheckCircle2 
} from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: ShoppingCart,
      title: "Quick Sales",
      description: "Process transactions rapidly with an intuitive interface designed for speed",
    },
    {
      icon: Package,
      title: "Inventory Management",
      description: "Track stock levels, receive low-stock alerts, and manage products seamlessly",
    },
    {
      icon: Users,
      title: "Customer Tracking",
      description: "Build relationships with customer profiles and purchase history",
    },
    {
      icon: BarChart3,
      title: "Powerful Analytics",
      description: "Make data-driven decisions with comprehensive sales reports and insights",
    },
  ];

  const benefits = [
    "Real-time sales tracking and reporting",
    "Multi-user support with role management",
    "Comprehensive product and service catalog",
    "Customer relationship management",
    "Inventory alerts and tracking",
    "Beautiful, modern interface",
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShoppingCart className="h-6 w-6" />
            </div>
            <span className="text-xl font-bold">POS System</span>
          </div>
          <Button 
            asChild
            size="lg"
            data-testid="button-login"
          >
            <a href="/api/login">Sign In</a>
          </Button>
        </div>
      </header>

      <main>
        <section className="py-20 px-6">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h1 className="text-5xl font-bold mb-6 tracking-tight">
                Next-Level Point of Sale System
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
                Everything you need to manage your business efficiently. Sales, inventory, 
                customers, and analytics - all in one powerful platform.
              </p>
              <div className="flex gap-4 justify-center">
                <Button 
                  asChild
                  size="lg" 
                  className="text-base px-8"
                  data-testid="button-get-started"
                >
                  <a href="/api/login">
                    Get Started
                    <TrendingUp className="ml-2 h-5 w-5" />
                  </a>
                </Button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-20">
              {features.map((feature) => (
                <Card key={feature.title} className="hover-elevate">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary flex-shrink-0">
                        <feature.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                        <p className="text-muted-foreground">{feature.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold mb-6 text-center">Everything You Need</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {benefits.map((benefit) => (
                    <div key={benefit} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm">{benefit}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>Professional Point of Sale System - Manage your business with confidence</p>
        </div>
      </footer>
    </div>
  );
}
