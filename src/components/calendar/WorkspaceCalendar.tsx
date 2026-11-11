import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { addDays, addWeeks, format, startOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';

export function CalendarWidget() {
  const [date, setDate] = useState(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(date, { weekStartsOn: 1 }), i));
  return <section className="animate-in-up py-2">
    <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">{format(date, 'MMMM, yyyy')}</h3><div className="flex gap-1"><Button size="icon" variant="ghost" className="h-7 w-7 bg-card" aria-label="Previous week" onClick={() => setDate(addWeeks(date, -1))}><ChevronLeft /></Button><Button size="icon" variant="ghost" className="h-7 w-7 bg-card" aria-label="Next week" onClick={() => setDate(addWeeks(date, 1))}><ChevronRight /></Button></div></div>
    <div className="grid grid-cols-7 gap-1">{days.map(day => <Button key={day.toISOString()} variant="ghost" onClick={() => setDate(day)} className={`h-14 flex-col gap-1 px-0 text-xs ${format(day, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd') ? 'bg-ink text-ink-foreground hover:bg-ink hover:text-ink-foreground' : ''}`}><span className="text-[10px]">{format(day, 'EEE')}</span><span>{format(day, 'd')}</span></Button>)}</div>
    <Link to="/calendar" className="mt-3 flex items-center justify-between text-xs text-muted-foreground">Calendar <ArrowUpRight className="size-3" /></Link>
  </section>;
}

export function WorkspaceCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  return <div className="animate-in-up"><div className="mb-6 flex items-center justify-between"><div><h1 className="text-2xl font-semibold">Calendar</h1><p className="mt-1 text-sm text-muted-foreground">{date ? format(date, 'EEEE, MMMM d, yyyy') : 'Select a date'}</p></div><Button variant="outline" onClick={() => setDate(new Date())}>Today</Button></div>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]"><div className="rounded-lg bg-card p-3 sm:p-6"><Calendar mode="single" selected={date} onSelect={setDate} month={date} onMonthChange={setDate} weekStartsOn={1} className="pointer-events-auto w-full bg-card [--cell-size:3rem] sm:[--cell-size:4rem]" classNames={{ root: 'w-full', months: 'w-full', month: 'w-full', day: 'flex-1' }} /></div><aside><h2 className="border-b border-border pb-3 text-sm font-semibold">Schedule</h2><div className="py-10 text-center"><p className="text-sm">No events scheduled</p><p className="mt-1 text-xs text-muted-foreground">{date ? format(date, 'MMMM d') : 'Select a day'}</p></div></aside></div>
  </div>;
}