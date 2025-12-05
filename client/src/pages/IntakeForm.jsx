import React from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select } from '../components/ui/select'
import { Checkbox } from '../components/ui/checkbox'

const schema = z.object({
    bio: z.object({
        name: z.string().min(1, "Name is required"),
        age: z.coerce.number().min(5, "Age must be at least 5").max(90, "Age must be under 90"),
        height: z.coerce.number().min(80, "Height must be at least 80cm").max(220, "Height under 220cm"),
        weight: z.coerce.number().min(20, "Weight must be at least 20kg").max(200, "Weight under 200kg"),
    }),
    sugar: z.object({
        consumes: z.boolean(),
        frequency: z.enum(["Daily", "Weekly", "Rarely"]).optional(),
        sources: z.array(z.string()).optional(),
    }).refine((data) => {
        if (data.consumes) {
            return !!data.frequency && data.sources && data.sources.length > 0;
        }
        return true;
    }, {
        message: "Frequency and at least one source required if sugar is consumed",
        path: ["frequency"],
    }),
    staple: z.object({
        type: z.enum(["Rice", "Roti", "Bread", "Mixed"]),
        heavyRiceEater: z.boolean().optional(),
    }),
    meals: z.object({
        breakfast: z.object({ time: z.string().min(1, "Time required"), food: z.string().min(1, "Food required") }),
        lunch: z.object({ time: z.string().min(1, "Time required"), food: z.string().min(1, "Food required") }),
        snacks: z.object({ time: z.string().min(1, "Time required"), food: z.string().min(1, "Food required") }),
        dinner: z.object({ time: z.string().min(1, "Time required"), food: z.string().min(1, "Food required") }),
    }),
    bioRhythm: z.object({
        sleepTime: z.string().min(1, "Sleep time required"),
        wakeTime: z.string().min(1, "Wake time required"),
    }),
}).superRefine((data, ctx) => {
    if (data.meals.lunch.time <= data.meals.breakfast.time) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Lunch must be after Breakfast", path: ["meals", "lunch", "time"] });
    }
    if (data.meals.dinner.time <= data.meals.snacks.time) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Dinner must be after Snacks", path: ["meals", "dinner", "time"] });
    }
});

export default function IntakeForm() {
    const navigate = useNavigate();
    const { register, handleSubmit, control, formState: { errors } } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            bio: { name: '', age: '', height: '', weight: '' },
            sugar: { consumes: false, sources: [] },
            staple: { type: 'Rice', heavyRiceEater: false },
            meals: {
                breakfast: { time: '08:00', food: '' },
                lunch: { time: '13:00', food: '' },
                snacks: { time: '17:00', food: '' },
                dinner: { time: '20:00', food: '' },
            },
            bioRhythm: { sleepTime: '23:00', wakeTime: '07:00' }
        }
    })

    const consumesSugar = useWatch({ control, name: 'sugar.consumes' });
    const stapleType = useWatch({ control, name: 'staple.type' });

    const onSubmit = async (data) => {
        try {
            const response = await fetch('/api/analyze-lifestyle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error("API Failed");
            const result = await response.json();
            navigate('/dashboard', { state: result });
        } catch (error) {
            console.error(error);
            alert("Analysis failed. Is backend running?");
        }
    }

    const sugarSourcesList = ["Sweets", "Chocolates", "Ice Cream", "Soft Drinks"];

    return (
        <div className="container mx-auto p-4 max-w-3xl animate-fade-in-up">
            <Card className="w-full shadow-2xl border-none bg-card/80 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-t-lg">
                    <CardTitle className="text-4xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">AI Lifestyle Architect</CardTitle>
                    <p className="text-center text-muted-foreground text-lg">Deep Dive Lifestyle Audit</p>
                </CardHeader>
                <CardContent className="p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">

                        {/* Bio Metrics Section */}
                        <div className="space-y-6 p-4 rounded-lg bg-background/50 hover:bg-background transition-colors duration-300">
                            <h3 className="text-2xl font-semibold border-b pb-2 flex items-center text-primary">
                                <span className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm mr-3 shadow-md">1</span>
                                Bio Metrics
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Name</Label>
                                    <Input id="name" placeholder="John Doe" {...register('bio.name')} className="h-12 border-primary/20 focus:border-primary transition-all" />
                                    {errors.bio?.name && <p className="text-sm text-destructive">{errors.bio.name.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="age">Age</Label>
                                    <Input type="number" id="age" placeholder="25" {...register('bio.age')} className="h-12 border-primary/20" />
                                    {errors.bio?.age && <p className="text-sm text-destructive">{errors.bio.age.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="height">Height (cm)</Label>
                                    <Input type="number" id="height" placeholder="175" {...register('bio.height')} className="h-12 border-primary/20" />
                                    {errors.bio?.height && <p className="text-sm text-destructive">{errors.bio.height.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="weight">Weight (kg)</Label>
                                    <Input type="number" id="weight" placeholder="70" {...register('bio.weight')} className="h-12 border-primary/20" />
                                    {errors.bio?.weight && <p className="text-sm text-destructive">{errors.bio.weight.message}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Sweet Tooth Profile */}
                        <div className="space-y-6 p-4 rounded-lg bg-background/50 hover:bg-background transition-colors duration-300">
                            <h3 className="text-2xl font-semibold border-b pb-2 flex items-center text-accent">
                                <span className="bg-accent text-accent-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm mr-3 shadow-md">2</span>
                                Sweet Tooth Profile
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center space-x-3 p-2 rounded hover:bg-accent/5 transition-colors">
                                    <Checkbox id="consumesSugar" {...register('sugar.consumes')} className="data-[state=checked]:bg-accent data-[state=checked]:border-accent text-white w-5 h-5" />
                                    <Label htmlFor="consumesSugar" className="font-medium text-lg cursor-pointer">Do you consume sugar regularly?</Label>
                                </div>

                                {consumesSugar && (
                                    <div className="pl-6 space-y-4 border-l-4 border-accent/20 ml-2 animate-fade-in-up">
                                        <div className="space-y-2">
                                            <Label htmlFor="sugarFrequency">Frequency</Label>
                                            <Select id="sugarFrequency" {...register('sugar.frequency')} className="h-12 border-accent/20 focus:ring-accent">
                                                <option value="">Select Frequency</option>
                                                <option value="Daily">Daily</option>
                                                <option value="Weekly">Weekly</option>
                                                <option value="Rarely">Rarely</option>
                                            </Select>
                                            {errors.sugar?.frequency && <p className="text-sm text-destructive">{errors.sugar.frequency.message}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Sources</Label>
                                            <div className="grid grid-cols-2 gap-3">
                                                {sugarSourcesList.map((source) => (
                                                    <div key={source} className="flex items-center space-x-2 p-2 rounded border border-transparent hover:border-accent/30 hover:bg-accent/5">
                                                        <input type="checkbox" value={source} className="accent-accent h-5 w-5" {...register('sugar.sources')} />
                                                        <span className="text-base">{source}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            {errors.sugar?.frequency && (!useWatch({ control, name: 'sugar.sources' })?.length) && <p className="text-sm text-destructive">Select at least one source</p>}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Staple Analysis */}
                        <div className="space-y-6 p-4 rounded-lg bg-background/50 hover:bg-background transition-colors duration-300">
                            <h3 className="text-2xl font-semibold border-b pb-2 flex items-center text-primary">
                                <span className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm mr-3 shadow-md">3</span>
                                Staple Analysis
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="stapleType">Primary Staple</Label>
                                    <Select id="stapleType" {...register('staple.type')} className="h-12 border-primary/20">
                                        <option value="Rice">Rice</option>
                                        <option value="Roti">Roti</option>
                                        <option value="Bread">Bread</option>
                                        <option value="Mixed">Mixed</option>
                                    </Select>
                                </div>
                                {(stapleType === 'Rice' || stapleType === 'Mixed') && (
                                    <div className="flex items-center space-x-3 pt-8 animate-fade-in-up">
                                        <Checkbox id="heavyRice" {...register('staple.heavyRiceEater')} className="w-5 h-5" />
                                        <Label htmlFor="heavyRice" className="text-lg">Are you a Heavy Rice Eater?</Label>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Daily Cycle */}
                        <div className="space-y-6 p-4 rounded-lg bg-background/50 hover:bg-background transition-colors duration-300">
                            <h3 className="text-2xl font-semibold border-b pb-2 flex items-center text-accent">
                                <span className="bg-accent text-accent-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm mr-3 shadow-md">4</span>
                                Daily Cycle
                            </h3>
                            <div className="space-y-8">
                                {['breakfast', 'lunch', 'snacks', 'dinner'].map((meal) => (
                                    <div key={meal} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end p-2 hover:bg-accent/5 rounded-lg transition-colors">
                                        <Label className="uppercase font-extrabold text-muted-foreground md:w-24 self-center text-lg tracking-wide">{meal}</Label>
                                        <div className="space-y-2">
                                            <Label className="text-xs text-muted-foreground uppercase tracking-widest">Time</Label>
                                            <Input type="time" {...register(`meals.${meal}.time`)} className="h-11 border-accent/20" />
                                            {errors.meals?.[meal]?.time && <p className="text-sm text-destructive">{errors.meals[meal].time.message}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs text-muted-foreground uppercase tracking-widest">Typical Food</Label>
                                            <Input placeholder={`e.g. ${meal === 'breakfast' ? 'Idli' : 'Rice'}`} {...register(`meals.${meal}.food`)} className="h-11 border-accent/20" />
                                            {errors.meals?.[meal]?.food && <p className="text-sm text-destructive">{errors.meals[meal].food.message}</p>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Bio Rhythm */}
                        <div className="space-y-6 p-4 rounded-lg bg-background/50 hover:bg-background transition-colors duration-300">
                            <h3 className="text-2xl font-semibold border-b pb-2 flex items-center text-primary">
                                <span className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm mr-3 shadow-md">5</span>
                                Bio Rhythm
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="sleepTime">Sleep Time</Label>
                                    <Input type="time" id="sleepTime" {...register('bioRhythm.sleepTime')} className="h-12 border-primary/20" />
                                    {errors.bioRhythm?.sleepTime && <p className="text-sm text-destructive">{errors.bioRhythm.sleepTime.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="wakeTime">Wake Time</Label>
                                    <Input type="time" id="wakeTime" {...register('bioRhythm.wakeTime')} className="h-12 border-primary/20" />
                                    {errors.bioRhythm?.wakeTime && <p className="text-sm text-destructive">{errors.bioRhythm.wakeTime.message}</p>}
                                </div>
                            </div>
                        </div>

                        <div className="pt-8">
                            <Button type="submit" className="w-full text-xl h-14 font-bold bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-xl transition-all hover:scale-[1.01]">
                                Generate AI Plan
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
