import React from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';

export default function Dashboard() {
    const location = useLocation();
    const data = location.state;

    if (!data) {
        return <Navigate to="/" replace />;
    }

    const { calculated_bmi, current_health_status, critical_red_flags, suggested_routine_table } = data;

    return (
        <div className="container mx-auto p-4 max-w-5xl space-y-8 animate-fade-in-up">
            <div className="flex justify-between items-center bg-gradient-to-r from-primary/20 to-accent/20 p-6 rounded-2xl backdrop-blur-md shadow-sm">
                <div>
                    <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent mb-2">Your Lifestyle Analysis</h1>
                    <p className="text-muted-foreground font-medium">AI-Powered Insights for a Better You</p>
                </div>
                <Button variant="outline" className="border-primary/50 hover:bg-primary/10" onClick={() => window.print()}>Print / PDF</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Health Summary */}
                <Card className="border-none shadow-xl bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-card overflow-hidden transition-all hover:shadow-2xl">
                    <CardHeader className="bg-blue-100/50 dark:bg-blue-900/30">
                        <CardTitle className="text-blue-700 dark:text-blue-300">Health Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6 p-6">
                        <div className="flex justify-between items-center border-b border-blue-100 dark:border-blue-800 pb-4">
                            <span className="text-muted-foreground font-medium">BMI Score</span>
                            <span className="text-4xl font-extrabold text-blue-600">{calculated_bmi?.toFixed(1) || "N/A"}</span>
                        </div>
                        <div className="flex justify-between items-center pb-2">
                            <span className="text-muted-foreground font-medium">Status</span>
                            <span className="text-xl font-bold text-blue-700 uppercase tracking-wide">{current_health_status || "Unknown"}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Critical Red Flags */}
                <Card className="border-none shadow-xl bg-gradient-to-br from-red-50 to-white dark:from-red-900/20 dark:to-card overflow-hidden transition-all hover:shadow-2xl">
                    <CardHeader className="bg-red-100/50 dark:bg-red-900/30">
                        <CardTitle className="text-red-700 dark:text-red-300 flex items-center">
                            Critical Red Flags
                            <span className="ml-2 bg-red-600 text-white text-xs px-2 py-1 rounded-full">{critical_red_flags?.length || 0}</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <ul className="space-y-3">
                            {critical_red_flags?.map((flag, idx) => (
                                <li key={idx} className="flex items-start text-red-800 dark:text-red-200 font-medium bg-red-100/40 dark:bg-red-900/20 p-2 rounded-md">
                                    <span className="mr-2">⚠️</span> {flag}
                                </li>
                            ))}
                            {!critical_red_flags?.length && <li className="text-green-600 font-bold text-lg flex items-center">✅ No major red flags detected!</li>}
                        </ul>
                    </CardContent>
                </Card>
            </div>

            {/* Suggested Routine */}
            <Card className="shadow-2xl border-none overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-secondary to-background">
                    <CardTitle className="text-2xl text-primary">Optimized Routine (Minimal Friction)</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="relative overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                                <tr>
                                    <th className="px-6 py-4 font-bold tracking-wider">Time</th>
                                    <th className="px-6 py-4 font-bold tracking-wider">Activity</th>
                                    <th className="px-6 py-4 font-bold tracking-wider">Why? (Science)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-muted/30">
                                {suggested_routine_table?.map((item, idx) => (
                                    <tr key={idx} className="bg-background hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-5 font-bold text-primary whitespace-nowrap">{item.time}</td>
                                        <td className="px-6 py-5 font-semibold text-foreground text-lg">{item.activity}</td>
                                        <td className="px-6 py-5 text-muted-foreground italic border-l border-muted/20">{item.reason}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            <div className="text-center pt-8 pb-12">
                <Button onClick={() => window.location.href = '/'} variant="secondary" className="px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">Start New Audit</Button>
            </div>
        </div>
    );
}
