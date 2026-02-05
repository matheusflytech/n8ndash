import { useState, useMemo, useCallback } from "react";
import { DollarSign, TrendingUp, ShoppingCart, Users, Percent, CalendarCheck } from "lucide-react";
import { Header } from "@/components/dashboard/Header";
import { KPICard } from "@/components/dashboard/KPICard";
import { DateFilter } from "@/components/dashboard/DateFilter";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { ProductsChart } from "@/components/dashboard/ProductsChart";
import { SourcesChart } from "@/components/dashboard/SourcesChart";
import { SalesTable } from "@/components/dashboard/SalesTable";
import { mockSales } from "@/data/mockSales";
import { Sale, DateFilter as DateFilterType, SalesStats } from "@/types/sale";
import { isWithinInterval, parseISO, isToday, startOfDay, endOfDay } from "date-fns";

const Index = () => {
  const [sales, setSales] = useState<Sale[]>(mockSales);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [dateFilter, setDateFilter] = useState<DateFilterType>({
    startDate: null,
    endDate: null,
    offerDescription: null,
  });

  const filteredSales = useMemo(() => {
    let result = sales;

    // Filter by date
    if (dateFilter.startDate || dateFilter.endDate) {
      result = result.filter((sale) => {
        const saleDate = parseISO(sale.order_date);
        const start = dateFilter.startDate ? startOfDay(dateFilter.startDate) : new Date(0);
        const end = dateFilter.endDate ? endOfDay(dateFilter.endDate) : new Date();
        return isWithinInterval(saleDate, { start, end });
      });
    }

    // Filter by offer description (text search)
    if (dateFilter.offerDescription) {
      const searchTerm = dateFilter.offerDescription.toLowerCase();
      result = result.filter((sale) => 
        sale.offer_description.toLowerCase().includes(searchTerm)
      );
    }

    return result;
  }, [sales, dateFilter]);


  const stats: SalesStats = useMemo(() => {
    const totalSales = filteredSales.length;
    const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.value, 0);
    const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;
    
    const todaySales = filteredSales.filter((sale) => isToday(parseISO(sale.order_date)));
    const salesToday = todaySales.length;
    const revenueToday = todaySales.reduce((sum, sale) => sum + sale.value, 0);

    return {
      totalSales,
      totalRevenue,
      averageTicket,
      salesToday,
      revenueToday,
      conversionRate: 3.2,
    };
  }, [filteredSales]);

  const handleRefresh = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      setLastUpdate(new Date());
      setIsLoading(false);
    }, 1000);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-[1600px] mx-auto">
        <Header 
          onRefresh={handleRefresh} 
          isLoading={isLoading} 
          lastUpdate={lastUpdate} 
        />

        <DateFilter 
          filter={dateFilter} 
          onFilterChange={setDateFilter}
        />

        {/* KPIs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
          <KPICard
            title="Total de Vendas"
            value={stats.totalSales}
            subtitle="vendas no período"
            icon={ShoppingCart}
            trend={{ value: 12.5, isPositive: true }}
            delay={0}
          />
          <KPICard
            title="Receita Total"
            value={formatCurrency(stats.totalRevenue)}
            subtitle="faturamento"
            icon={DollarSign}
            trend={{ value: 8.2, isPositive: true }}
            delay={50}
          />
          <KPICard
            title="Ticket Médio"
            value={formatCurrency(stats.averageTicket)}
            subtitle="por venda"
            icon={TrendingUp}
            trend={{ value: 2.1, isPositive: true }}
            delay={100}
          />
          <KPICard
            title="Vendas Hoje"
            value={stats.salesToday}
            subtitle="transações"
            icon={CalendarCheck}
            delay={150}
          />
          <KPICard
            title="Receita Hoje"
            value={formatCurrency(stats.revenueToday)}
            subtitle="faturamento do dia"
            icon={DollarSign}
            delay={200}
          />
          <KPICard
            title="Taxa de Conversão"
            value={`${stats.conversionRate}%`}
            subtitle="visitantes → vendas"
            icon={Percent}
            trend={{ value: 0.3, isPositive: true }}
            delay={250}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <SalesChart sales={filteredSales} />
          <ProductsChart sales={filteredSales} />
        </div>

        {/* Sources Chart + Table */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <SourcesChart sales={filteredSales} />
          </div>
          <div className="lg:col-span-2">
            <SalesTable sales={filteredSales} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
