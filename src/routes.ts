import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { EmployeeRole } from '@/entities/Employee';
import {
    ensureAccessDeclared,
    ensureAuthenticated,
    ensureRole,
} from '@/middlewares';
import { authenticateEmployeeController } from '@/useCases/AuthenticateEmployee';
import {
    authenticateEmployeeBodySchema,
    authenticateEmployeeResponseSchema,
} from '@/useCases/AuthenticateEmployee/AuthenticateEmployeeSchema';
import { cancelBillController } from '@/useCases/CancelBill';
import { cancelBillParamsSchema } from '@/useCases/CancelBill/CancelBillSchema';
import { cancelOrderItemController } from '@/useCases/CancelOrderItem';
import {
    cancelOrderItemBodySchema,
    cancelOrderItemParamsSchema,
} from '@/useCases/CancelOrderItem/CancelOrderItemSchema';
import { cancelPaymentController } from '@/useCases/CancelPayment';
import { cancelPaymentParamsSchema } from '@/useCases/CancelPayment/CancelPaymentSchema';
import { changeOwnPinController } from '@/useCases/ChangeOwnPin';
import { changeOwnPinBodySchema } from '@/useCases/ChangeOwnPin/ChangeOwnPinSchema';
import { checkHealthController } from '@/useCases/CheckHealth';
import {
    checkHealthResponseSchema,
    checkHealthUnavailableResponseSchema,
} from '@/useCases/CheckHealth/CheckHealthSchema';
import { closeBillController } from '@/useCases/CloseBill';
import { closeBillParamsSchema } from '@/useCases/CloseBill/CloseBillSchema';
import { createCategoryController } from '@/useCases/CreateCategory';
import { createCategoryBodySchema } from '@/useCases/CreateCategory/CreateCategorySchema';
import { createEmployeeController } from '@/useCases/CreateEmployee';
import { createEmployeeBodySchema } from '@/useCases/CreateEmployee/CreateEmployeeSchema';
import { createOrderController } from '@/useCases/CreateOrder';
import { createOrderBodySchema } from '@/useCases/CreateOrder/CreateOrderSchema';
import { createProductController } from '@/useCases/CreateProduct';
import { createProductBodySchema } from '@/useCases/CreateProduct/CreateProductSchema';
import { createProductVariationController } from '@/useCases/CreateProductVariation';
import {
    createProductVariationBodySchema,
    createProductVariationParamsSchema,
} from '@/useCases/CreateProductVariation/CreateProductVariationSchema';
import { createTableController } from '@/useCases/CreateTable';
import { createTableBodySchema } from '@/useCases/CreateTable/CreateTableSchema';
import { deliverOrderItemsController } from '@/useCases/DeliverOrderItems';
import { deliverOrderItemsBodySchema } from '@/useCases/DeliverOrderItems/DeliverOrderItemsSchema';
import { getBestSellersReportController } from '@/useCases/GetBestSellersReport';
import {
    getBestSellersReportQuerySchema,
    getBestSellersReportResponseSchema,
} from '@/useCases/GetBestSellersReport/GetBestSellersReportSchema';
import { getBillController } from '@/useCases/GetBill';
import {
    getBillParamsSchema,
    getBillResponseSchema,
} from '@/useCases/GetBill/GetBillSchema';
import { getEmployeeController } from '@/useCases/GetEmployee';
import {
    getEmployeeParamsSchema,
    getEmployeeResponseSchema,
} from '@/useCases/GetEmployee/GetEmployeeSchema';
import { getEstablishmentController } from '@/useCases/GetEstablishment';
import { getEstablishmentResponseSchema } from '@/useCases/GetEstablishment/GetEstablishmentSchema';
import { getMenuController } from '@/useCases/GetMenu';
import { getMenuResponseSchema } from '@/useCases/GetMenu/GetMenuSchema';
import { getOrderController } from '@/useCases/GetOrder';
import {
    getOrderParamsSchema,
    getOrderResponseSchema,
} from '@/useCases/GetOrder/GetOrderSchema';
import { getPaymentMethodsReportController } from '@/useCases/GetPaymentMethodsReport';
import {
    getPaymentMethodsReportQuerySchema,
    getPaymentMethodsReportResponseSchema,
} from '@/useCases/GetPaymentMethodsReport/GetPaymentMethodsReportSchema';
import { getProductController } from '@/useCases/GetProduct';
import {
    getProductParamsSchema,
    getProductResponseSchema,
} from '@/useCases/GetProduct/GetProductSchema';
import { getProfileController } from '@/useCases/GetProfile';
import { getProfileResponseSchema } from '@/useCases/GetProfile/GetProfileSchema';
import { getRevenueReportController } from '@/useCases/GetRevenueReport';
import {
    getRevenueReportQuerySchema,
    getRevenueReportResponseSchema,
} from '@/useCases/GetRevenueReport/GetRevenueReportSchema';
import { getSalesByWaiterReportController } from '@/useCases/GetSalesByWaiterReport';
import {
    getSalesByWaiterReportQuerySchema,
    getSalesByWaiterReportResponseSchema,
} from '@/useCases/GetSalesByWaiterReport/GetSalesByWaiterReportSchema';
import { listBillsController } from '@/useCases/ListBills';
import {
    listBillsQuerySchema,
    listBillsResponseSchema,
} from '@/useCases/ListBills/ListBillsSchema';
import { listCategoriesController } from '@/useCases/ListCategories';
import { listCategoriesResponseSchema } from '@/useCases/ListCategories/ListCategoriesSchema';
import { listEmployeesController } from '@/useCases/ListEmployees';
import {
    listEmployeesQuerySchema,
    listEmployeesResponseSchema,
} from '@/useCases/ListEmployees/ListEmployeesSchema';
import { listOrderItemsController } from '@/useCases/ListOrderItems';
import {
    listOrderItemsQuerySchema,
    listOrderItemsResponseSchema,
} from '@/useCases/ListOrderItems/ListOrderItemsSchema';
import { listProductsController } from '@/useCases/ListProducts';
import {
    listProductsQuerySchema,
    listProductsResponseSchema,
} from '@/useCases/ListProducts/ListProductsSchema';
import { listTablesController } from '@/useCases/ListTables';
import {
    listTablesQuerySchema,
    listTablesResponseSchema,
} from '@/useCases/ListTables/ListTablesSchema';
import { markOrderItemReadyController } from '@/useCases/MarkOrderItemReady';
import { markOrderItemReadyParamsSchema } from '@/useCases/MarkOrderItemReady/MarkOrderItemReadySchema';
import { refreshTokenController } from '@/useCases/RefreshToken';
import {
    refreshTokenBodySchema,
    refreshTokenResponseSchema,
} from '@/useCases/RefreshToken/RefreshTokenSchema';
import { registerPaymentController } from '@/useCases/RegisterPayment';
import {
    registerPaymentBodySchema,
    registerPaymentParamsSchema,
} from '@/useCases/RegisterPayment/RegisterPaymentSchema';
import { resetEmployeePinController } from '@/useCases/ResetEmployeePin';
import {
    resetEmployeePinBodySchema,
    resetEmployeePinParamsSchema,
} from '@/useCases/ResetEmployeePin/ResetEmployeePinSchema';
import { setCategoryActiveController } from '@/useCases/SetCategoryActive';
import {
    setCategoryActiveBodySchema,
    setCategoryActiveParamsSchema,
} from '@/useCases/SetCategoryActive/SetCategoryActiveSchema';
import { setEmployeeActiveController } from '@/useCases/SetEmployeeActive';
import {
    setEmployeeActiveBodySchema,
    setEmployeeActiveParamsSchema,
} from '@/useCases/SetEmployeeActive/SetEmployeeActiveSchema';
import { setProductActiveController } from '@/useCases/SetProductActive';
import {
    setProductActiveBodySchema,
    setProductActiveParamsSchema,
} from '@/useCases/SetProductActive/SetProductActiveSchema';
import { setProductAvailabilityController } from '@/useCases/SetProductAvailability';
import {
    setProductAvailabilityBodySchema,
    setProductAvailabilityParamsSchema,
} from '@/useCases/SetProductAvailability/SetProductAvailabilitySchema';
import { setProductVariationActiveController } from '@/useCases/SetProductVariationActive';
import {
    setProductVariationActiveBodySchema,
    setProductVariationActiveParamsSchema,
} from '@/useCases/SetProductVariationActive/SetProductVariationActiveSchema';
import { setTableActiveController } from '@/useCases/SetTableActive';
import {
    setTableActiveBodySchema,
    setTableActiveParamsSchema,
} from '@/useCases/SetTableActive/SetTableActiveSchema';
import { startOrderItemPreparationController } from '@/useCases/StartOrderItemPreparation';
import { startOrderItemPreparationParamsSchema } from '@/useCases/StartOrderItemPreparation/StartOrderItemPreparationSchema';
import { updateCategoryController } from '@/useCases/UpdateCategory';
import {
    updateCategoryBodySchema,
    updateCategoryParamsSchema,
} from '@/useCases/UpdateCategory/UpdateCategorySchema';
import { updateEmployeeController } from '@/useCases/UpdateEmployee';
import {
    updateEmployeeBodySchema,
    updateEmployeeParamsSchema,
} from '@/useCases/UpdateEmployee/UpdateEmployeeSchema';
import { updateEstablishmentController } from '@/useCases/UpdateEstablishment';
import { updateEstablishmentBodySchema } from '@/useCases/UpdateEstablishment/UpdateEstablishmentSchema';
import { updateProductController } from '@/useCases/UpdateProduct';
import {
    updateProductBodySchema,
    updateProductParamsSchema,
} from '@/useCases/UpdateProduct/UpdateProductSchema';
import { updateProductVariationController } from '@/useCases/UpdateProductVariation';
import {
    updateProductVariationBodySchema,
    updateProductVariationParamsSchema,
} from '@/useCases/UpdateProductVariation/UpdateProductVariationSchema';
import { updateTableController } from '@/useCases/UpdateTable';
import {
    updateTableBodySchema,
    updateTableParamsSchema,
} from '@/useCases/UpdateTable/UpdateTableSchema';

type Router = ReturnType<typeof withZod>;

const OWNER_ONLY: readonly EmployeeRole[] = ['OWNER'];
const OWNER_AND_WAITER: readonly EmployeeRole[] = ['OWNER', 'WAITER'];
const OWNER_AND_KITCHEN: readonly EmployeeRole[] = ['OWNER', 'KITCHEN'];
const ALL_ROLES: readonly EmployeeRole[] = ['OWNER', 'WAITER', 'KITCHEN'];

function withZod(app: FastifyInstance) {
    return app.withTypeProvider<ZodTypeProvider>();
}

function registerSystemRoutes(router: Router): void {
    router.get(
        '/health',
        {
            config: { public: true },
            schema: {
                summary: 'Verifica se a API e o banco estão no ar',
                tags: ['Sistema'],
                response: {
                    200: checkHealthResponseSchema,
                    503: checkHealthUnavailableResponseSchema,
                },
            },
        },
        (request, reply) => checkHealthController.handle(request, reply),
    );
}

function registerSessionRoutes(router: Router): void {
    router.post(
        '/login',
        {
            config: { public: true },
            schema: {
                summary: 'Entra com telefone e PIN',
                tags: ['Sessão'],
                body: authenticateEmployeeBodySchema,
                response: { 200: authenticateEmployeeResponseSchema },
            },
        },
        (request, reply) =>
            authenticateEmployeeController.handle(request, reply),
    );

    router.post(
        '/refresh',
        {
            config: { public: true },
            schema: {
                summary: 'Renova a sessão com o token de renovação',
                tags: ['Sessão'],
                body: refreshTokenBodySchema,
                response: { 200: refreshTokenResponseSchema },
            },
        },
        (request, reply) => refreshTokenController.handle(request, reply),
    );

    router.get(
        '/me',
        {
            config: { roles: ALL_ROLES },
            schema: {
                summary: 'Mostra os dados do funcionário logado',
                tags: ['Sessão'],
                response: { 200: getProfileResponseSchema },
            },
        },
        (request, reply) => getProfileController.handle(request, reply),
    );

    router.patch(
        '/me/pin',
        {
            config: { roles: ALL_ROLES },
            schema: {
                summary: 'Troca o próprio PIN',
                tags: ['Sessão'],
                body: changeOwnPinBodySchema,
            },
        },
        (request, reply) => changeOwnPinController.handle(request, reply),
    );
}

function registerEmployeeRoutes(router: Router): void {
    router.post(
        '/employees',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Cadastra um funcionário',
                tags: ['Funcionários'],
                body: createEmployeeBodySchema,
            },
        },
        (request, reply) => createEmployeeController.handle(request, reply),
    );

    router.get(
        '/employees',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Lista os funcionários',
                tags: ['Funcionários'],
                querystring: listEmployeesQuerySchema,
                response: { 200: listEmployeesResponseSchema },
            },
        },
        (request, reply) => listEmployeesController.handle(request, reply),
    );

    router.get(
        '/employees/:id',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Mostra um funcionário',
                tags: ['Funcionários'],
                params: getEmployeeParamsSchema,
                response: { 200: getEmployeeResponseSchema },
            },
        },
        (request, reply) => getEmployeeController.handle(request, reply),
    );

    router.put(
        '/employees/:id',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Altera nome, telefone e perfil de um funcionário',
                tags: ['Funcionários'],
                params: updateEmployeeParamsSchema,
                body: updateEmployeeBodySchema,
            },
        },
        (request, reply) => updateEmployeeController.handle(request, reply),
    );

    router.patch(
        '/employees/:id/active',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Ativa ou desativa um funcionário',
                tags: ['Funcionários'],
                params: setEmployeeActiveParamsSchema,
                body: setEmployeeActiveBodySchema,
            },
        },
        (request, reply) => setEmployeeActiveController.handle(request, reply),
    );

    router.patch(
        '/employees/:id/pin',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary:
                    'Redefine o PIN e desbloqueia o login de um funcionário',
                tags: ['Funcionários'],
                params: resetEmployeePinParamsSchema,
                body: resetEmployeePinBodySchema,
            },
        },
        (request, reply) => resetEmployeePinController.handle(request, reply),
    );
}

function registerTableRoutes(router: Router): void {
    router.post(
        '/tables',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Cadastra uma mesa',
                tags: ['Mesas'],
                body: createTableBodySchema,
            },
        },
        (request, reply) => createTableController.handle(request, reply),
    );

    router.get(
        '/tables',
        {
            config: { roles: OWNER_AND_WAITER },
            schema: {
                summary: 'Lista as mesas com a comanda aberta de cada uma',
                tags: ['Mesas'],
                querystring: listTablesQuerySchema,
                response: { 200: listTablesResponseSchema },
            },
        },
        (request, reply) => listTablesController.handle(request, reply),
    );

    router.put(
        '/tables/:id',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Altera a identificação de uma mesa',
                tags: ['Mesas'],
                params: updateTableParamsSchema,
                body: updateTableBodySchema,
            },
        },
        (request, reply) => updateTableController.handle(request, reply),
    );

    router.patch(
        '/tables/:id/active',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Ativa ou desativa uma mesa',
                tags: ['Mesas'],
                params: setTableActiveParamsSchema,
                body: setTableActiveBodySchema,
            },
        },
        (request, reply) => setTableActiveController.handle(request, reply),
    );
}

function registerCategoryRoutes(router: Router): void {
    router.post(
        '/categories',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Cadastra uma categoria',
                tags: ['Categorias'],
                body: createCategoryBodySchema,
            },
        },
        (request, reply) => createCategoryController.handle(request, reply),
    );

    router.get(
        '/categories',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Lista as categorias na ordem do cardápio',
                tags: ['Categorias'],
                response: { 200: listCategoriesResponseSchema },
            },
        },
        (request, reply) => listCategoriesController.handle(request, reply),
    );

    router.put(
        '/categories/:id',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Altera nome e ordem de uma categoria',
                tags: ['Categorias'],
                params: updateCategoryParamsSchema,
                body: updateCategoryBodySchema,
            },
        },
        (request, reply) => updateCategoryController.handle(request, reply),
    );

    router.patch(
        '/categories/:id/active',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Ativa ou desativa uma categoria',
                tags: ['Categorias'],
                params: setCategoryActiveParamsSchema,
                body: setCategoryActiveBodySchema,
            },
        },
        (request, reply) => setCategoryActiveController.handle(request, reply),
    );
}

function registerProductRoutes(router: Router): void {
    router.post(
        '/products',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Cadastra um produto com as variações',
                tags: ['Produtos'],
                body: createProductBodySchema,
            },
        },
        (request, reply) => createProductController.handle(request, reply),
    );

    router.get(
        '/products',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Lista os produtos',
                tags: ['Produtos'],
                querystring: listProductsQuerySchema,
                response: { 200: listProductsResponseSchema },
            },
        },
        (request, reply) => listProductsController.handle(request, reply),
    );

    router.get(
        '/products/:id',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Mostra um produto',
                tags: ['Produtos'],
                params: getProductParamsSchema,
                response: { 200: getProductResponseSchema },
            },
        },
        (request, reply) => getProductController.handle(request, reply),
    );

    router.put(
        '/products/:id',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Altera os dados de um produto',
                tags: ['Produtos'],
                params: updateProductParamsSchema,
                body: updateProductBodySchema,
            },
        },
        (request, reply) => updateProductController.handle(request, reply),
    );

    router.patch(
        '/products/:id/active',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Põe ou tira um produto do cardápio',
                tags: ['Produtos'],
                params: setProductActiveParamsSchema,
                body: setProductActiveBodySchema,
            },
        },
        (request, reply) => setProductActiveController.handle(request, reply),
    );

    router.patch(
        '/products/:id/availability',
        {
            config: { roles: OWNER_AND_KITCHEN },
            schema: {
                summary: 'Marca um produto como em falta ou disponível',
                tags: ['Produtos'],
                params: setProductAvailabilityParamsSchema,
                body: setProductAvailabilityBodySchema,
            },
        },
        (request, reply) =>
            setProductAvailabilityController.handle(request, reply),
    );

    router.post(
        '/products/:id/variations',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Cadastra uma variação do produto',
                tags: ['Produtos'],
                params: createProductVariationParamsSchema,
                body: createProductVariationBodySchema,
            },
        },
        (request, reply) =>
            createProductVariationController.handle(request, reply),
    );

    router.put(
        '/products/:id/variations/:variationId',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Altera nome e preço de uma variação',
                tags: ['Produtos'],
                params: updateProductVariationParamsSchema,
                body: updateProductVariationBodySchema,
            },
        },
        (request, reply) =>
            updateProductVariationController.handle(request, reply),
    );

    router.patch(
        '/products/:id/variations/:variationId/active',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Ativa ou desativa uma variação',
                tags: ['Produtos'],
                params: setProductVariationActiveParamsSchema,
                body: setProductVariationActiveBodySchema,
            },
        },
        (request, reply) =>
            setProductVariationActiveController.handle(request, reply),
    );

    router.get(
        '/menu',
        {
            config: { roles: ALL_ROLES },
            schema: {
                summary: 'Mostra o cardápio pronto para uso',
                tags: ['Produtos'],
                response: { 200: getMenuResponseSchema },
            },
        },
        (request, reply) => getMenuController.handle(request, reply),
    );
}

function registerOrderRoutes(router: Router): void {
    router.post(
        '/orders',
        {
            config: { roles: OWNER_AND_WAITER },
            schema: {
                summary:
                    'Lança um pedido numa mesa; 201 ao gravar, 200 se já existia',
                tags: ['Pedidos'],
                body: createOrderBodySchema,
            },
        },
        (request, reply) => createOrderController.handle(request, reply),
    );

    router.get(
        '/orders/:id',
        {
            config: { roles: OWNER_AND_WAITER },
            schema: {
                summary: 'Mostra um pedido',
                tags: ['Pedidos'],
                params: getOrderParamsSchema,
                response: { 200: getOrderResponseSchema },
            },
        },
        (request, reply) => getOrderController.handle(request, reply),
    );
}

function registerOrderItemRoutes(router: Router): void {
    router.get(
        '/order-items',
        {
            config: { roles: ALL_ROLES },
            schema: {
                summary:
                    'Lista itens de comandas abertas: fila de preparo, retirada e avisos',
                tags: ['Itens do pedido'],
                querystring: listOrderItemsQuerySchema,
                response: { 200: listOrderItemsResponseSchema },
            },
        },
        (request, reply) => listOrderItemsController.handle(request, reply),
    );

    router.patch(
        '/order-items/:id/start',
        {
            config: { roles: OWNER_AND_KITCHEN },
            schema: {
                summary: 'Inicia o preparo de um item',
                tags: ['Itens do pedido'],
                params: startOrderItemPreparationParamsSchema,
            },
        },
        (request, reply) =>
            startOrderItemPreparationController.handle(request, reply),
    );

    router.patch(
        '/order-items/:id/ready',
        {
            config: { roles: OWNER_AND_KITCHEN },
            schema: {
                summary: 'Marca um item como pronto',
                tags: ['Itens do pedido'],
                params: markOrderItemReadyParamsSchema,
            },
        },
        (request, reply) => markOrderItemReadyController.handle(request, reply),
    );

    router.post(
        '/order-items/deliver',
        {
            config: { roles: OWNER_AND_WAITER },
            schema: {
                summary: 'Entrega vários itens de uma vez, tudo ou nada',
                tags: ['Itens do pedido'],
                body: deliverOrderItemsBodySchema,
            },
        },
        (request, reply) => deliverOrderItemsController.handle(request, reply),
    );

    router.patch(
        '/order-items/:id/cancel',
        {
            config: { roles: ALL_ROLES },
            schema: {
                summary: 'Cancela um item com motivo',
                tags: ['Itens do pedido'],
                params: cancelOrderItemParamsSchema,
                body: cancelOrderItemBodySchema,
            },
        },
        (request, reply) => cancelOrderItemController.handle(request, reply),
    );
}

function registerBillRoutes(router: Router): void {
    router.get(
        '/bills',
        {
            config: { roles: OWNER_AND_WAITER },
            schema: {
                summary: 'Lista as comandas',
                tags: ['Comandas'],
                querystring: listBillsQuerySchema,
                response: { 200: listBillsResponseSchema },
            },
        },
        (request, reply) => listBillsController.handle(request, reply),
    );

    router.get(
        '/bills/:id',
        {
            config: { roles: OWNER_AND_WAITER },
            schema: {
                summary: 'Mostra a comanda com pedidos, valores e pagamentos',
                tags: ['Comandas'],
                params: getBillParamsSchema,
                response: { 200: getBillResponseSchema },
            },
        },
        (request, reply) => getBillController.handle(request, reply),
    );

    router.post(
        '/bills/:id/payments',
        {
            config: { roles: OWNER_AND_WAITER },
            schema: {
                summary:
                    'Registra um pagamento; 201 ao gravar, 200 se já existia',
                tags: ['Comandas'],
                params: registerPaymentParamsSchema,
                body: registerPaymentBodySchema,
            },
        },
        (request, reply) => registerPaymentController.handle(request, reply),
    );

    router.patch(
        '/bills/:id/payments/:paymentId/cancel',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Cancela um pagamento',
                tags: ['Comandas'],
                params: cancelPaymentParamsSchema,
            },
        },
        (request, reply) => cancelPaymentController.handle(request, reply),
    );

    router.post(
        '/bills/:id/close',
        {
            config: { roles: OWNER_AND_WAITER },
            schema: {
                summary: 'Fecha a comanda',
                tags: ['Comandas'],
                params: closeBillParamsSchema,
            },
        },
        (request, reply) => closeBillController.handle(request, reply),
    );

    router.post(
        '/bills/:id/cancel',
        {
            config: { roles: OWNER_AND_WAITER },
            schema: {
                summary: 'Cancela uma comanda aberta por engano',
                tags: ['Comandas'],
                params: cancelBillParamsSchema,
            },
        },
        (request, reply) => cancelBillController.handle(request, reply),
    );
}

function registerEstablishmentRoutes(router: Router): void {
    router.get(
        '/establishment',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Mostra os dados do estabelecimento',
                tags: ['Estabelecimento'],
                response: { 200: getEstablishmentResponseSchema },
            },
        },
        (request, reply) => getEstablishmentController.handle(request, reply),
    );

    router.put(
        '/establishment',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Altera os dados e a taxa de serviço',
                tags: ['Estabelecimento'],
                body: updateEstablishmentBodySchema,
            },
        },
        (request, reply) =>
            updateEstablishmentController.handle(request, reply),
    );
}

function registerReportRoutes(router: Router): void {
    router.get(
        '/reports/revenue',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Faturamento por dia ou mês e ticket médio',
                tags: ['Relatórios'],
                querystring: getRevenueReportQuerySchema,
                response: { 200: getRevenueReportResponseSchema },
            },
        },
        (request, reply) => getRevenueReportController.handle(request, reply),
    );

    router.get(
        '/reports/payment-methods',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Recebimentos por forma de pagamento',
                tags: ['Relatórios'],
                querystring: getPaymentMethodsReportQuerySchema,
                response: { 200: getPaymentMethodsReportResponseSchema },
            },
        },
        (request, reply) =>
            getPaymentMethodsReportController.handle(request, reply),
    );

    router.get(
        '/reports/best-sellers',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Produtos mais vendidos',
                tags: ['Relatórios'],
                querystring: getBestSellersReportQuerySchema,
                response: { 200: getBestSellersReportResponseSchema },
            },
        },
        (request, reply) =>
            getBestSellersReportController.handle(request, reply),
    );

    router.get(
        '/reports/sales-by-waiter',
        {
            config: { roles: OWNER_ONLY },
            schema: {
                summary: 'Vendas por garçom em comandas fechadas',
                tags: ['Relatórios'],
                querystring: getSalesByWaiterReportQuerySchema,
                response: { 200: getSalesByWaiterReportResponseSchema },
            },
        },
        (request, reply) =>
            getSalesByWaiterReportController.handle(request, reply),
    );
}

export async function routes(app: FastifyInstance): Promise<void> {
    app.addHook('onRoute', ensureAccessDeclared);
    app.addHook('onRequest', ensureAuthenticated);
    app.addHook('onRequest', ensureRole);

    const router = withZod(app);

    registerSystemRoutes(router);
    registerSessionRoutes(router);
    registerEmployeeRoutes(router);
    registerTableRoutes(router);
    registerCategoryRoutes(router);
    registerProductRoutes(router);
    registerOrderRoutes(router);
    registerOrderItemRoutes(router);
    registerBillRoutes(router);
    registerEstablishmentRoutes(router);
    registerReportRoutes(router);
}
