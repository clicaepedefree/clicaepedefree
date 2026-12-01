import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Users, Phone, Mail, Calendar, LogOut, Shield, DollarSign, Lock, Unlock, TrendingUp, CloudUpload, ExternalLink, Tag } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useToast } from "@/hooks/use-toast";
import { useSuperAdmin } from "@/hooks/useSuperAdmin";
import { useSuperAdminRestaurantAccess } from "@/hooks/useSuperAdminAccess";
import { SuperAdminRestaurantSelector } from "@/components/dashboard/SuperAdminRestaurantSelector";

import { SubscriptionEditor } from "@/components/billing/SubscriptionEditor";
import { accessLabels, billing, plans, type Subscription } from "@/lib/platform-subscription";

type BillingReport = { stores: Record<string, Subscription>; total: number; month: number };

interface RestaurantWithEmail {
  id: string;
  name: string;
  responsible_name?: string;
  whatsapp: string;
  user_email: string;
  slug: string;
  created_at: string;
  logo_url?: string;
  banner_url?: string;
  total_revenue: number;
  monthly_revenue: number;
  monthly_orders: number;
  is_open: boolean;
  is_blocked: boolean;
  revenue_block_exempt_until?: string;
  tax_id?: string;
  selected_plan?: string;
}

const SuperAdmin = () => {
  const [restaurants, setRestaurants] = useState<RestaurantWithEmail[]>([]);
  const [report, setReport] = useState<BillingReport | null>(null);
  const [editing, setEditing] = useState<RestaurantWithEmail | null>(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [syncingAgendor, setSyncingAgendor] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { isAuthenticated, session, loading: authLoading, logout } = useSuperAdmin();
  
  // Hook para gerenciar acesso a qualquer restaurante
  const { 
    allRestaurants, 
    selectedRestaurantId, 
    selectRestaurant, 
    clearSelection 
  } = useSuperAdminRestaurantAccess();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/super-admin/auth');
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchRestaurants();
    }
  }, [isAuthenticated]);

  const fetchRestaurants = async () => {
    try {
      const summary = await billing<BillingReport>("report");
      setReport(summary);
      const items: RestaurantWithEmail[] = [];
      const pageSize = 500;
      for (let start = 0; ; start += pageSize) {
        const { data, error } = await supabase.rpc("get_restaurants_with_emails")
          .order("created_at", { ascending: false }).order("id").range(start, start + pageSize - 1);
        if (error) throw error;
        const page = data ?? [];
        items.push(...page.map(restaurant => ({ ...restaurant, user_email: restaurant.user_email || "Email não encontrado" })));
        if (page.length < pageSize) break;
      }
      setRestaurants(items);
    } catch (error: any) {
      console.error('Error:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar dados",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatWhatsApp = (whatsapp: string) => {
    // Format phone number for better display
    const cleaned = whatsapp.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    }
    return whatsapp;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const filtered = restaurants.filter(restaurant => {
    const item = report?.stores[restaurant.id];
    return filter === "all" || item?.state === filter || item?.plan === filter || (filter === "pending" && item?.manual_status === "pending");
  });

  const toggleRestaurantBlock = async (restaurantId: string, isCurrentlyBlocked: boolean) => {
    try {
      const { error } = await supabase.rpc('admin_set_restaurant_block', {
        restaurant_id: restaurantId, set_blocked: !isCurrentlyBlocked,
      });
      if (error) throw error;

      toast({
        title: !isCurrentlyBlocked ? "Restaurante bloqueado" : "Restaurante liberado",
        description: !isCurrentlyBlocked 
          ? "O restaurante não pode mais receber pedidos"
          : "O acesso segue o prazo da assinatura ou do teste",
      });

      fetchRestaurants();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: error.message,
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/super-admin/auth');
  };

  const handleSyncAgendor = async () => {
    setSyncingAgendor(true);
    try {
      console.log('Starting Agendor sync...');
      
      const { data, error } = await supabase.functions.invoke('sync-all-agendor-deals');
      
      if (error) {
        console.error('Error syncing with Agendor:', error);
        throw error;
      }

      console.log('Agendor sync result:', data);

      toast({
        title: "Sincronização concluída!",
        description: `${data.synced} negócios criados no Agendor${data.failed > 0 ? ` (${data.failed} falharam)` : ''}`,
      });
    } catch (error: any) {
      console.error('Error:', error);
      toast({
        title: "Erro na sincronização",
        description: error.message || "Erro ao sincronizar com Agendor",
        variant: "destructive",
      });
    } finally {
      setSyncingAgendor(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Carregando...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">Super Admin - Painel de Controle</h1>
            <p className="text-muted-foreground">
              Visão geral de todas as empresas cadastradas na plataforma
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span>Logado como: {session?.email}</span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/super-admin/financeiro')}
              className="flex items-center gap-2"
            >
              <TrendingUp className="h-4 w-4" />
              Financeiro · PIX
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/super-admin/gateway')}
              className="flex items-center gap-2"
            >
              <DollarSign className="h-4 w-4" />
              Gateway ValidaPay
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              onClick={handleSyncAgendor}
              disabled={syncingAgendor}
              className="flex items-center gap-2"
            >
              <CloudUpload className="h-4 w-4" />
              {syncingAgendor ? "Sincronizando..." : "Sincronizar Agendor"}
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleLogout}
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>

        {/* Super Admin Restaurant Access */}
        <div className="mb-8">
          <SuperAdminRestaurantSelector
            restaurants={allRestaurants}
            selectedRestaurantId={selectedRestaurantId}
            onSelect={selectRestaurant}
            onClear={clearSelection}
          />
          
          {selectedRestaurantId && (
            <Button 
              onClick={() => navigate('/admin')}
              className="mt-3 flex items-center gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              Acessar Dashboard do Restaurante
            </Button>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Empresas</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{restaurants.length}</div>
              <p className="text-xs text-muted-foreground">
                Restaurantes cadastrados
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assinaturas · Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(report?.total ?? 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Pagamentos confirmados de assinatura
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Novos Este Mês</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {restaurants.filter(r => {
                  const created = new Date(r.created_at);
                  const now = new Date();
                  return created.getMonth() === now.getMonth() && 
                         created.getFullYear() === now.getFullYear();
                }).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Cadastros recentes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assinaturas · Mês</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(report?.month ?? 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Assinaturas recebidas neste mês
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Com Logo</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {restaurants.filter(r => r.logo_url).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Têm logo configurada
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Restaurants Table */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Empresas Cadastradas</CardTitle>
            <label className="block text-sm">Filtrar assinatura
              <select value={filter} onChange={event => setFilter(event.target.value)} className="ml-2 rounded border bg-background p-2">
                <option value="all">Todas</option><option value="monthly">Plano mensal</option><option value="annual">Plano anual</option>
                {Object.entries(accessLabels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome do Estabelecimento</TableHead>
                    <TableHead>Responsável</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>WhatsApp</TableHead>
                    <TableHead>CPF/CNPJ</TableHead>
                    <TableHead>Plano</TableHead>
                    <TableHead>Fat. Mês Atual</TableHead>
                    <TableHead>Vendas Mês</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((restaurant) => (
                    <TableRow key={restaurant.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {restaurant.logo_url && (
                            <img 
                              src={restaurant.logo_url} 
                              alt="Logo" 
                              className="w-8 h-8 rounded object-cover"
                            />
                          )}
                          {restaurant.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        {restaurant.responsible_name || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          {restaurant.user_email}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          {formatWhatsApp(restaurant.whatsapp)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {restaurant.tax_id || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-muted-foreground" />
                          <span>{report?.stores[restaurant.id]?.plan ? plans[report.stores[restaurant.id].plan].label : "—"}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatCurrency(Number(restaurant.monthly_revenue || 0))}
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-primary">
                          {Number(restaurant.monthly_orders || 0)} pedido{Number(restaurant.monthly_orders || 0) !== 1 ? 's' : ''}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge variant={restaurant.is_blocked ? "destructive" : restaurant.is_open ? "default" : "secondary"}>
                            {restaurant.is_blocked ? "Bloqueada" : restaurant.is_open ? "Aberta" : "Fechada"}
                          </Badge>
                          {restaurant.logo_url && (
                            <Badge variant="outline" className="text-xs">Logo OK</Badge>
                          )}
                          {report?.stores[restaurant.id] && <>
                            <Badge variant="outline">{accessLabels[report.stores[restaurant.id].state]}</Badge>
                            {report.stores[restaurant.id].manual_status === "pending" && report.stores[restaurant.id].state !== "pending" &&
                              <Badge variant="outline">Pagamento pendente</Badge>}
                            <small>{formatDate(report.stores[restaurant.id].paid_until ?? report.stores[restaurant.id].trial_until)}</small>
                          </>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant={restaurant.is_blocked ? "default" : "destructive"}
                            onClick={() => toggleRestaurantBlock(restaurant.id, restaurant.is_blocked)}
                            className="flex items-center gap-1 text-xs"
                          >
                            {restaurant.is_blocked ? (
                              <>
                                <Unlock className="h-3 w-3" />
                                Liberar
                              </>
                            ) : (
                              <>
                                <Lock className="h-3 w-3" />
                                Bloquear
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setEditing(restaurant)}
                            className="flex items-center gap-1 text-xs"
                          >
                            Assinatura
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {filtered.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhuma empresa encontrada
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {editing && <SubscriptionEditor store={editing} subscription={report?.stores[editing.id]} close={() => setEditing(null)}
        saved={() => { setEditing(null); void fetchRestaurants(); }} />}
      <Footer />
    </div>
  );
};

export default SuperAdmin;