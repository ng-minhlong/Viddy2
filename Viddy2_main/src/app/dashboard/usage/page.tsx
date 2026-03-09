"use client"

import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart3, Video, Clock, Zap } from "lucide-react";

const stats = [
  { label: "Videos Created", value: "24", icon: Video, color: "text-primary" },
  { label: "Minutes Edited", value: "186", icon: Clock, color: "text-accent" },
  { label: "Effects Used", value: "97", icon: Zap, color: "text-primary" },
  { label: "Exports", value: "18", icon: BarChart3, color: "text-accent" },
];

const Usage = () => {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Usage</h1>
          <p className="text-muted-foreground mt-1">Monitor your plan usage and limits</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-5 flex flex-col gap-2">
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Plan: Pro</CardTitle>
            <CardDescription>Resets on April 1, 2026</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Video Exports</span>
                <span className="text-foreground font-medium">18 / 50</span>
              </div>
              <Progress value={36} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Storage</span>
                <span className="text-foreground font-medium">3.2 GB / 10 GB</span>
              </div>
              <Progress value={32} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">AI Subtitle Minutes</span>
                <span className="text-foreground font-medium">42 / 120 min</span>
              </div>
              <Progress value={35} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Usage;
