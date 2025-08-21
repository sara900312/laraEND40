import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArabicText } from '@/components/ui/arabic-text';
import { Separator } from '@/components/ui/separator';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Package, 
  Store, 
  User, 
  Phone, 
  MapPin,
  AlertCircle,
  Truck,
  RefreshCw
} from 'lucide-react';
import { 
  getOrderDetails, 
  type OrderDetails, 
  type StoreResponse, 
  type OrderItem 
} from '@/services/getOrderService';
import { formatCurrency } from '@/utils/currency';

interface EnhancedOrderDetailsProps {
  orderId: string;
  userType: 'admin' | 'store' | 'customer';
  storeId?: string;
  customerPhone?: string;
  onOrderUpdate?: (order: OrderDetails) => void;
}

export const EnhancedOrderDetails: React.FC<EnhancedOrderDetailsProps> = ({
  orderId,
  userType,
  storeId,
  customerPhone,
  onOrderUpdate
}) => {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrderDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      const options = {
        adminMode: userType === 'admin',
        storeId: userType === 'store' ? storeId : undefined,
        customerPhone: userType === 'customer' ? customerPhone : undefined
      };

      const orderData = await getOrderDetails(orderId, options);
      
      if (orderData) {
        setOrder(orderData);
        if (onOrderUpdate) {
          onOrderUpdate(orderData);
        }
      } else {
        setError('لم يتم العثور على الطلب أو ليس لديك صلاحية لعرضه');
      }
    } catch (err) {
      console.error('خطأ في تحميل تفاصيل الطلب:', err);
      setError('حدث خطأ في تحميل تفاصيل الطلب');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      loadOrderDetails();
    }
  }, [orderId, userType, storeId, customerPhone]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available':
      case 'ready':
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'unavailable':
      case 'customer_rejected':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'partial':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return <Badge className="bg-green-100 text-green-800">متاح</Badge>;
      case 'unavailable':
        return <Badge variant="destructive">غير متاح</Badge>;
      case 'ready':
        return <Badge className="bg-blue-100 text-blue-800">جاهز للتسليم</Badge>;
      case 'partial':
        return <Badge className="bg-yellow-100 text-yellow-800">متاح جزئياً</Badge>;
      case 'customer_rejected':
        return <Badge variant="destructive">مرفوض من العميل</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">مكتمل</Badge>;
      default:
        return <Badge variant="secondary">قيد الانتظار</Badge>;
    }
  };

  const renderStoreResponse = (store: StoreResponse) => {
    return (
      <Card key={store.store_id} className="border-r-4 border-r-blue-500">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4 text-blue-600" />
              <CardTitle className="text-sm">
                <ArabicText>{store.store_name}</ArabicText>
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(store.response_type)}
              {getStatusBadge(store.response_type)}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-3">
          {store.items && store.items.length > 0 && (
            <div className="space-y-2">
              <ArabicText className="font-medium text-sm">المنتجات:</ArabicText>
              {store.items.map((item: OrderItem, index: number) => (
                <div key={index} className="bg-gray-50 p-2 rounded text-sm">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{item.product_name}</span>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(item.availability_status)}
                      <span>{formatCurrency(item.total_price)}</span>
                    </div>
                  </div>
                  <div className="text-gray-600 text-xs mt-1">
                    الكمية المطلوبة: {item.quantity} | 
                    {item.available_quantity !== undefined && (
                      <> المتاح: {item.available_quantity}</>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {store.total_amount && (
            <div className="flex justify-between items-center pt-2 border-t">
              <ArabicText className="font-medium">المجموع:</ArabicText>
              <span className="font-bold text-lg">
                {formatCurrency(store.total_amount)}
              </span>
            </div>
          )}

          {store.notes && (
            <div className="bg-yellow-50 p-2 rounded border">
              <ArabicText className="text-xs font-medium text-yellow-800">
                ملاحظات: {store.notes}
              </ArabicText>
            </div>
          )}

          {store.response_date && (
            <div className="text-xs text-gray-500 text-center">
              آخر تحديث: {new Date(store.response_date).toLocaleString('ar-IQ')}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderCustomerInfo = () => {
    if (!order || userType === 'customer') return null;

    return (
      <Card className="border-r-4 border-r-green-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <User className="w-4 h-4" />
            <ArabicText>معلومات العميل</ArabicText>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-600" />
            <span className="font-medium">{order.customer_name}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-gray-600" />
            <span dir="ltr">{order.customer_phone}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-gray-600" />
            <span className="text-sm">
              {order.customer_address}, {order.customer_city}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderOrderSummary = () => {
    if (!order) return null;

    return (
      <Card className="border-r-4 border-r-purple-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Package className="w-4 h-4" />
            <ArabicText>ملخص الطلب</ArabicText>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <ArabicText>رقم الطلب:</ArabicText>
            <Badge variant="outline">{order.order_code}</Badge>
          </div>
          
          <div className="flex justify-between items-center">
            <ArabicText>الحالة العامة:</ArabicText>
            {getStatusBadge(order.order_status)}
          </div>

          <div className="flex justify-between items-center">
            <ArabicText>المبلغ الإجمالي:</ArabicText>
            <span className="font-bold text-lg">
              {formatCurrency(order.total_amount)}
            </span>
          </div>

          {order.estimated_delivery_time && (
            <div className="flex justify-between items-center">
              <ArabicText>وقت التسليم المتوقع:</ArabicText>
              <div className="flex items-center gap-1">
                <Truck className="w-4 h-4 text-blue-600" />
                <span className="text-sm">
                  {new Date(order.estimated_delivery_time).toLocaleString('ar-IQ')}
                </span>
              </div>
            </div>
          )}

          {order.division_details?.is_divided && (
            <div className="bg-blue-50 p-2 rounded border">
              <ArabicText className="text-xs font-medium text-blue-800">
                طلب مقسم على {order.division_details.stores_count} متاجر
              </ArabicText>
            </div>
          )}

          <div className="text-xs text-gray-500 text-center">
            تم الإنشاء: {new Date(order.created_at).toLocaleString('ar-IQ')}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <ArabicText className="mr-2">جاري تحميل تفاصيل الطلب...</ArabicText>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-6 text-center">
          <XCircle className="w-12 h-12 text-red-600 mx-auto mb-2" />
          <ArabicText className="text-red-800 font-medium">{error}</ArabicText>
          <Button 
            onClick={loadOrderDetails} 
            variant="outline" 
            size="sm" 
            className="mt-3"
          >
            <RefreshCw className="w-4 h-4 ml-2" />
            <ArabicText>إعادة المحاولة</ArabicText>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!order) {
    return (
      <Card className="border-gray-200">
        <CardContent className="p-6 text-center">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-2" />
          <ArabicText className="text-gray-600">لم يتم العثور على الطلب</ArabicText>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* ملخص الطلب */}
      {renderOrderSummary()}

      {/* معلومات العميل */}
      {renderCustomerInfo()}

      {/* ردود المتاجر */}
      {order.stores && order.stores.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold">
              <ArabicText>ردود المتاجر ({order.stores.length})</ArabicText>
            </h3>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2">
            {order.stores.map(renderStoreResponse)}
          </div>
        </div>
      )}

      {/* تفاصيل إضافية */}
      {order.order_details && (
        <Card>
          <CardHeader>
            <CardTitle>
              <ArabicText>تفاصيل إضافية</ArabicText>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-700 whitespace-pre-wrap">
              {order.order_details}
            </div>
          </CardContent>
        </Card>
      )}

      {/* زر تحديث */}
      <div className="flex justify-center">
        <Button 
          onClick={loadOrderDetails} 
          variant="outline" 
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          <ArabicText>تحديث البيانات</ArabicText>
        </Button>
      </div>
    </div>
  );
};

export default EnhancedOrderDetails;
