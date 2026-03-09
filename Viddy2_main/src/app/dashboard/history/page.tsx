"use client"
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Play } from "lucide-react";

const historyData = [
  { id: 1, name: "Summer Vlog Edit", date: "Mar 7, 2026", duration: "2:34", status: "completed", template: "TikTok Viral" },
  { id: 2, name: "Podcast Highlight #12", date: "Mar 5, 2026", duration: "5:12", status: "completed", template: "Podcast Clip" },
  { id: 3, name: "Product Launch Reel", date: "Mar 3, 2026", duration: "0:58", status: "completed", template: "YouTube Shorts" },
  { id: 4, name: "Meme Compilation", date: "Mar 1, 2026", duration: "3:20", status: "processing", template: "Meme Edit" },
  { id: 5, name: "Tutorial Clip", date: "Feb 28, 2026", duration: "8:05", status: "completed", template: "YouTube Shorts" },
  { id: 6, name: "Behind the Scenes", date: "Feb 25, 2026", duration: "1:45", status: "failed", template: "TikTok Viral" },
];

const statusVariant = (status: string) => {
  if (status === "completed") return "default";
  if (status === "processing") return "secondary";
  return "destructive";
};

const History = () => {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">History</h1>
          <p className="text-muted-foreground mt-1">View your recent video edits and exports</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Projects</CardTitle>
            <CardDescription>{historyData.length} projects total</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Template</TableHead>
                  <TableHead className="hidden sm:table-cell">Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {historyData.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium text-foreground">{item.name}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{item.template}</TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{item.duration}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(item.status)}>{item.status}</Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{item.date}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Play className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default History;
