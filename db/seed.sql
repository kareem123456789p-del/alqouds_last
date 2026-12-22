--
-- PostgreSQL database dump
--


-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: branches; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.branches VALUES (1, 'القدس 1', NULL, NULL, true, '2026-08-22 21:11:33.403911', 1);
INSERT INTO public.branches VALUES (2, 'القدس 2', NULL, NULL, true, '2026-08-22 21:11:33.403911', 1);


--
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.doctors VALUES (8, 'حسام', 'جراحة عامة', '012525251', NULL, NULL, 'active', 'السيل ', 60000.00, 30.00, '2026-08-25 21:03:36.749246', 2);


--
-- Data for Name: pharmacies; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.pharmacies VALUES (4, 'ناجح', NULL, 'د ناجح', 'النفق', '01123346199', NULL, 'active', 40000.00, 4000.00, '2026-11-09 15:35:41.531953', 1);
INSERT INTO public.pharmacies VALUES (3, 'الامل', NULL, 'احمد النجار', 'السيل', '01155424966', NULL, 'active', 40000.00, 14500.00, '2026-09-19 13:53:17.066863', 2);


--
-- Data for Name: client_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.client_transactions VALUES (4, 8, NULL, 'ORDER', 500.00, 2, '2026-10-14 23:10:37.714813', 2);
INSERT INTO public.client_transactions VALUES (7, NULL, 4, 'ORDER', 2780.00, 4, '2026-11-09 15:36:19.230856', 1);
INSERT INTO public.client_transactions VALUES (8, NULL, 4, 'CANCEL', -2780.00, 4, '2026-11-09 16:46:06.783168', 1);
INSERT INTO public.client_transactions VALUES (9, NULL, 4, 'ORDER', 4887.50, 5, '2026-11-09 16:46:33.185285', 1);
INSERT INTO public.client_transactions VALUES (10, NULL, 4, 'PAYMENT', -887.50, 4, '2026-11-09 16:51:44.130773', 1);
INSERT INTO public.client_transactions VALUES (1, NULL, 3, 'ORDER', 275.00, 1, '2026-09-20 20:13:34.9283', 2);
INSERT INTO public.client_transactions VALUES (2, NULL, 3, 'PAYMENT', -75.00, 1, '2026-09-30 21:58:47.156554', 2);
INSERT INTO public.client_transactions VALUES (3, NULL, 3, 'PAYMENT', -50.00, 2, '2026-10-14 21:50:54.68514', 2);
INSERT INTO public.client_transactions VALUES (5, NULL, 3, 'ORDER', 22500.00, 3, '2026-11-02 17:57:57.70344', 2);
INSERT INTO public.client_transactions VALUES (6, NULL, 3, 'PAYMENT', -2650.00, 3, '2026-11-02 17:59:22.004428', 2);
INSERT INTO public.client_transactions VALUES (12, 8, NULL, 'PAYMENT', -10.00, 6, '2026-11-20 21:36:28.106803', 2);
INSERT INTO public.client_transactions VALUES (13, 8, NULL, 'ORDER', 165.00, 9, '2026-11-20 22:58:50.089862', 2);
INSERT INTO public.client_transactions VALUES (14, NULL, 3, 'PAYMENT', -400.00, 7, '2026-12-18 16:11:35.326381', 2);
INSERT INTO public.client_transactions VALUES (15, NULL, 3, 'PAYMENT', -1000.00, 8, '2026-12-18 16:11:54.627675', 2);
INSERT INTO public.client_transactions VALUES (16, NULL, 3, 'PAYMENT', -4500.00, 9, '2026-12-18 16:12:17.301013', 2);
INSERT INTO public.client_transactions VALUES (17, 8, NULL, 'PAYMENT', -655.00, 10, '2026-12-18 16:12:34.819845', 2);
INSERT INTO public.client_transactions VALUES (18, 8, NULL, 'ORDER', 30.00, 10, '2026-12-21 18:29:36.413453', 2);


--
-- Data for Name: staff; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.staff VALUES (6, 'System Admin', 'ADMIN', NULL, NULL, 'active', 0.00, '2026-08-24 22:39:55.193042', '1000', '$2b$10$CNgMEl3DLlzLO3uDBspLCumKoI2/ADGhmw123LghbU3CZPlceESZK', 1);
INSERT INTO public.staff VALUES (5, 'pc ', '', NULL, NULL, 'active', 0.00, '2026-08-24 19:45:15.733662', '11111', '$2b$10$r0pLvr9saTcRHOEwAH4f4./h9XIIlhD9h.Qh.CNuKg/Hn.VV3Iyoq', 2);
INSERT INTO public.staff VALUES (7, 'اسلام ', 'DEPUTY_MANAGER', NULL, NULL, 'active', 0.00, '2026-08-24 23:12:35.603486', '11301', '$2b$10$D8oMmd7SYV0N2crYYBSrU.leq9MEK/8OMu1T95dUosLKzDs4asCWG', 1);
INSERT INTO public.staff VALUES (4, 'حسام فوزي ', 'DEPUTY_MANAGER', NULL, NULL, 'active', 0.00, '2026-08-22 22:07:18.157027', '11201', '$2b$10$CRiF56Zy6PsVXfFUx6nj6eX8bSdxTTLKP21OIWCHCZHsXsq42z2LC', 2);


--
-- Data for Name: employee_withdrawals; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: local_suppliers; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.local_suppliers VALUES (12, 'LOC-0201', 'حسام', 'حسام', '0125556545', 'حسام', NULL, '2026-08-25 21:07:48.558075', '2026-08-25 21:07:48.558075', 2, true);
INSERT INTO public.local_suppliers VALUES (13, 'LOC-0201', 'علاء', 'hamada', '0105645842', 'cairo', NULL, '2026-11-06 14:54:56.535459', '2026-11-06 14:54:56.535459', 1, true);


--
-- Data for Name: uom; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.uom VALUES (1, 'Tablet', 1);
INSERT INTO public.uom VALUES (2, 'Box', 1);
INSERT INTO public.uom VALUES (3, 'Bottle', 1);
INSERT INTO public.uom VALUES (4, 'Vial', 1);
INSERT INTO public.uom VALUES (5, 'Ampoule', 1);
INSERT INTO public.uom VALUES (6, 'Strip', 1);
INSERT INTO public.uom VALUES (7, 'Sachet', 1);
INSERT INTO public.uom VALUES (8, 'Piece', 1);


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.products VALUES (1, 'Amoxicillin 500mg', 'AMX-500', 'Antibiotic', 'EgyptPharma', 480, 12.50, 8.00, NULL, NULL, 1, 2, 24.0000, 1, 0, '2026-08-21 22:08:39.499518', 1);
INSERT INTO public.products VALUES (2, 'Paracetamol 500mg', 'PCM-500', 'Analgesic', 'CairoChem', 1200, 5.00, 2.50, NULL, NULL, 1, 6, 10.0000, 1, 0, '2026-08-21 22:08:39.499518', 1);
INSERT INTO public.products VALUES (3, 'Omeprazole 20mg', 'OMP-020', 'Gastric', 'MediBridge', 336, 18.00, 11.00, NULL, NULL, 1, 2, 28.0000, 1, 0, '2026-08-21 22:08:39.499518', 1);
INSERT INTO public.products VALUES (4, 'Metformin 850mg', 'MET-850', 'Diabetes', 'NilePharma', 600, 22.00, 14.50, NULL, NULL, 1, 2, 30.0000, 1, 0, '2026-08-21 22:08:39.499518', 1);
INSERT INTO public.products VALUES (5, 'Atorvastatin 40mg', 'ATV-040', 'Cardiovascular', 'HealthLine EG', 280, 35.00, 23.00, NULL, NULL, 1, 2, 28.0000, 1, 0, '2026-08-21 22:08:39.499518', 1);
INSERT INTO public.products VALUES (6, 'Azithromycin 500mg', 'AZI-500', 'Antibiotic', 'EgyptPharma', 72, 45.00, 30.00, NULL, NULL, 1, 6, 6.0000, 1, 0, '2026-08-21 22:08:39.499518', 1);
INSERT INTO public.products VALUES (7, 'Cetirizine 10mg', 'CTZ-010', 'Antihistamine', 'CairoChem', 500, 8.00, 4.00, NULL, NULL, 1, 6, 10.0000, 1, 0, '2026-08-21 22:08:39.499518', 1);
INSERT INTO public.products VALUES (12, 'جهاز محلول', NULL, NULL, NULL, 49979, 3.00, 3.00, NULL, NULL, 8, NULL, 1.0000, 0, 1, '2026-11-02 17:51:01.550278', 1);
INSERT INTO public.products VALUES (9, 'شرايط سكر', NULL, NULL, NULL, 51, 150.00, 150.00, NULL, NULL, 8, NULL, 1.0000, 0, 1, '2026-08-24 23:45:32.883652', 1);
INSERT INTO public.products VALUES (8, 'جهاز سكر ', NULL, NULL, NULL, 82, 200.00, 200.00, NULL, NULL, 8, NULL, 1.0000, 0, 1, '2026-08-21 22:14:29.100098', 1);


--
-- Data for Name: warehouses; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.warehouses VALUES (18, 'النفق', '1', '2026-09-08 12:36:24.70187', 1);
INSERT INTO public.warehouses VALUES (19, 'السيل', '1', '2026-09-08 12:37:03.421934', 2);


--
-- Data for Name: import_logs; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.import_logs VALUES (1, 8, NULL, NULL, 20, 200.00, 0, NULL, 'Active', 'SHP-1787340241301-RSK4T', NULL, '2026-08-21 22:24:01.324358', 1, NULL);
INSERT INTO public.import_logs VALUES (2, 8, NULL, NULL, 10, 200.00, 0, NULL, 'Active', 'SHP-1787602558477-48LQQ', NULL, '2026-08-24 23:15:58.499008', 1, NULL);
INSERT INTO public.import_logs VALUES (3, 9, NULL, NULL, 20, 150.00, 0, NULL, 'Active', 'SHP-1787604379821-IQQF2', NULL, '2026-08-24 23:46:19.954718', 1, NULL);
INSERT INTO public.import_logs VALUES (8, 8, 19, 12, 10, 250.00, 0, NULL, 'Active', 'SHP-1788862823642-S1QBJ', NULL, '2026-09-08 13:20:23.767881', 2, NULL);
INSERT INTO public.import_logs VALUES (9, 8, 19, 12, 10, 200.00, 0, NULL, 'Active', 'SHP-1792007905978-PKXD6', NULL, '2026-10-14 22:58:26.103614', 2, NULL);
INSERT INTO public.import_logs VALUES (10, 9, 19, 12, 10, 100.00, 0, NULL, 'Active', 'SHP-1792008770363-YWGZB', NULL, '2026-10-14 23:12:50.385723', 2, NULL);
INSERT INTO public.import_logs VALUES (11, 12, 19, 12, 50000, 2.50, 0, NULL, 'Active', 'SHP-1793634779788-HMEUO', NULL, '2026-11-02 17:52:59.812227', 2, NULL);
INSERT INTO public.import_logs VALUES (12, 9, 18, 13, 10, 150.00, 0, NULL, 'Active', 'SHP-1793974158502-BSYZC', NULL, '2026-11-06 16:09:18.529521', 1, NULL);
INSERT INTO public.import_logs VALUES (13, 9, 18, 13, 20, 150.00, 0, NULL, 'Active', 'SHP-1793974158502-BSYZC', NULL, '2026-11-06 16:09:18.529521', 1, NULL);
INSERT INTO public.import_logs VALUES (14, 8, 18, 13, 50, 200.00, 0, NULL, 'Active', 'SHP-1793974158502-BSYZC', NULL, '2026-11-06 16:09:18.529521', 1, NULL);
INSERT INTO public.import_logs VALUES (15, 12, 19, 12, 10, 3.00, 0, NULL, 'Active', 'SHP-1795200422781-V9CML', NULL, '2026-11-20 20:47:02.846575', 2, NULL);


--
-- Data for Name: warehouse_inventory; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.warehouse_inventory VALUES (16, 19, 8, NULL, '2026-11-11', 0, 20, 3, '2026-10-14 22:58:26.103614', 200.00, 2, 0);
INSERT INTO public.warehouse_inventory VALUES (19, 18, 9, NULL, '2026-12-22', 0, 20, 4, '2026-11-06 16:09:18.529521', 150.00, 1, 0);
INSERT INTO public.warehouse_inventory VALUES (20, 18, 9, NULL, '2027-06-22', 15, 20, 4, '2026-11-06 16:09:18.529521', 150.00, 1, 0);
INSERT INTO public.warehouse_inventory VALUES (15, 19, 8, NULL, '2029-09-22', 0, 20, 3, '2026-09-08 13:20:23.767881', 250.00, 2, 0);
INSERT INTO public.warehouse_inventory VALUES (22, 19, 12, NULL, NULL, 10, 20, 3, '2026-11-20 20:47:02.846575', 3.00, 2, 0);
INSERT INTO public.warehouse_inventory VALUES (18, 19, 12, NULL, '2030-05-12', 42469, 10000, 7, '2026-11-02 17:52:59.812227', 2.50, 2, 0);
INSERT INTO public.warehouse_inventory VALUES (17, 19, 9, NULL, '2026-11-25', 1, 20, 3, '2026-10-14 23:12:50.385723', 100.00, 2, 0);
INSERT INTO public.warehouse_inventory VALUES (21, 18, 8, NULL, NULL, 39, 40, 4, '2026-11-06 16:09:18.529521', 200.00, 1, 0);


--
-- Data for Name: inventory_batch_allocations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.inventory_batch_allocations VALUES (1, 'retail_sale', 5, 6, 2, 19, 12, 18, 20, 0, 2.50, 2.00, '2026-12-21 19:31:50.641604');
INSERT INTO public.inventory_batch_allocations VALUES (2, 'retail_sale', 6, 7, 2, 19, 12, 18, 2, 0, 2.50, 20.00, '2026-12-21 19:39:46.284145');
INSERT INTO public.inventory_batch_allocations VALUES (3, 'retail_sale', 6, 8, 2, 19, 9, 17, 1, 0, 100.00, 250.00, '2026-12-21 19:39:46.284145');
INSERT INTO public.inventory_batch_allocations VALUES (4, 'retail_sale', 7, 9, 2, 19, 12, 18, 1, 0, 2.50, 1.00, '2026-12-21 19:43:46.517783');
INSERT INTO public.inventory_batch_allocations VALUES (5, 'retail_sale', 8, 10, 2, 19, 12, 18, 1, 0, 2.50, 2.00, '2026-12-21 19:49:28.973804');
INSERT INTO public.inventory_batch_allocations VALUES (6, 'retail_sale', 9, 11, 2, 19, 9, 17, 1, 0, 100.00, 250.00, '2026-12-21 19:54:39.420502');
INSERT INTO public.inventory_batch_allocations VALUES (7, 'retail_sale', 9, 12, 2, 19, 12, 18, 1, 0, 2.50, 2.00, '2026-12-21 19:54:39.420502');
INSERT INTO public.inventory_batch_allocations VALUES (8, 'retail_sale', 10, 13, 2, 19, 9, 17, 1, 0, 100.00, 250.00, '2026-12-22 00:06:30.361728');
INSERT INTO public.inventory_batch_allocations VALUES (9, 'retail_sale', 11, 14, 2, 19, 9, 17, 1, 0, 100.00, 250.00, '2026-12-22 00:12:21.218579');
INSERT INTO public.inventory_batch_allocations VALUES (10, 'retail_sale', 12, 15, 2, 19, 9, 17, 1, 0, 100.00, 250.00, '2026-12-22 00:17:46.669879');
INSERT INTO public.inventory_batch_allocations VALUES (11, 'retail_sale', 13, 16, 2, 19, 9, 17, 1, 0, 100.00, 250.00, '2026-12-22 00:26:54.95885');
INSERT INTO public.inventory_batch_allocations VALUES (12, 'retail_sale', 14, 17, 2, 19, 9, 17, 1, 0, 100.00, 250.00, '2026-12-22 00:32:48.982478');
INSERT INTO public.inventory_batch_allocations VALUES (13, 'retail_sale', 15, 18, 2, 19, 9, 17, 1, 0, 100.00, 250.00, '2026-12-22 00:35:24.66456');
INSERT INTO public.inventory_batch_allocations VALUES (14, 'retail_sale', 16, 19, 1, 18, 8, 21, 1, 0, 200.00, 250.00, '2026-12-22 00:45:03.763216');


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.orders VALUES (1, '#ORD-2026-1001', NULL, 3, 19, NULL, '2026-09-20', 275.00, 'Dispatched', '2026-09-20 20:13:34.9283', 2, NULL);
INSERT INTO public.orders VALUES (2, '#ORD-2026-1002', 8, NULL, 19, NULL, '2026-10-14', 500.00, 'Dispatched', '2026-10-14 23:10:37.714813', 2, NULL);
INSERT INTO public.orders VALUES (3, '#ORD-2026-1003', NULL, 3, 19, NULL, '2026-11-02', 22500.00, 'Dispatched', '2026-11-02 17:57:57.70344', 2, NULL);
INSERT INTO public.orders VALUES (4, '#ORD-2026-1004', NULL, 4, 18, NULL, '2026-11-09', 2780.00, 'Cancelled', '2026-11-09 15:36:19.230856', 1, NULL);
INSERT INTO public.orders VALUES (5, '#ORD-2026-1005', NULL, 4, 18, NULL, '2026-11-09', 4887.50, 'Dispatched', '2026-11-09 16:46:33.185285', 1, NULL);
INSERT INTO public.orders VALUES (9, '#ORD-2026-1006', 8, NULL, 19, NULL, '2026-11-20', 165.00, 'Pending', '2026-11-20 22:58:50.089862', 2, 4);
INSERT INTO public.orders VALUES (10, '#ORD-2026-1007', 8, NULL, 19, NULL, '2026-12-21', 30.00, 'Pending', '2026-12-21 18:29:36.413453', 2, 4);


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.order_items VALUES (1, 1, 8, 19, NULL, NULL, NULL, 1, 0, NULL, 250.00, 275.00, 0.10, 0.00, 0.00, 275.00, 2, 0.00, 0.00, false);
INSERT INTO public.order_items VALUES (2, 2, 8, 19, NULL, NULL, NULL, 2, 0, NULL, 200.00, 250.00, 0.25, 0.00, 0.00, 500.00, 2, 0.00, 0.00, false);
INSERT INTO public.order_items VALUES (3, 3, 12, 19, NULL, NULL, NULL, 7500, 0, NULL, 2.50, 3.00, 0.20, 0.00, 0.00, 22500.00, 2, 0.00, 0.00, false);
INSERT INTO public.order_items VALUES (4, 4, 8, 18, NULL, NULL, NULL, 5, 0, NULL, 200.00, 220.00, 0.10, 0.00, 0.00, 1100.00, 1, 0.00, 0.00, false);
INSERT INTO public.order_items VALUES (5, 4, 9, 18, NULL, NULL, NULL, 10, 0, NULL, 150.00, 168.00, 0.12, 0.00, 0.00, 1680.00, 1, 0.00, 0.00, false);
INSERT INTO public.order_items VALUES (6, 5, 8, 18, NULL, NULL, NULL, 10, 0, NULL, 200.00, 230.00, 0.15, 0.00, 0.00, 2300.00, 1, 0.00, 0.00, false);
INSERT INTO public.order_items VALUES (7, 5, 9, 18, NULL, NULL, NULL, 15, 0, NULL, 150.00, 172.50, 0.15, 0.00, 0.00, 2587.50, 1, 0.00, 0.00, false);
INSERT INTO public.order_items VALUES (11, 9, 9, 19, NULL, NULL, NULL, 1, 0, NULL, 150.00, 165.00, 0.10, 0.00, 0.00, 165.00, 2, 0.00, 0.00, false);
INSERT INTO public.order_items VALUES (12, 10, 12, 19, NULL, NULL, NULL, 10, 0, NULL, 2.50, 3.00, 0.50, 0.00, 0.00, 30.00, 2, 25.00, 5.00, false);


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.payments VALUES (4, NULL, 4, 887.50, 'كاش', NULL, NULL, '2026-11-09 16:51:44.130773', 1);
INSERT INTO public.payments VALUES (1, NULL, 3, 75.00, 'كاش', NULL, NULL, '2026-09-30 21:58:47.156554', 2);
INSERT INTO public.payments VALUES (2, NULL, 3, 50.00, 'كاش', NULL, NULL, '2026-10-14 21:50:54.68514', 2);
INSERT INTO public.payments VALUES (3, NULL, 3, 2650.00, 'كاش', NULL, NULL, '2026-11-02 17:59:22.004428', 2);
INSERT INTO public.payments VALUES (6, 8, NULL, 10.00, 'كاش', NULL, NULL, '2026-11-20 21:36:28.106803', 2);
INSERT INTO public.payments VALUES (7, NULL, 3, 400.00, 'كاش', NULL, NULL, '2026-12-18 16:11:35.326381', 2);
INSERT INTO public.payments VALUES (8, NULL, 3, 1000.00, 'كاش', NULL, NULL, '2026-12-18 16:11:54.627675', 2);
INSERT INTO public.payments VALUES (9, NULL, 3, 4500.00, 'كاش', NULL, NULL, '2026-12-18 16:12:17.301013', 2);
INSERT INTO public.payments VALUES (10, 8, NULL, 655.00, 'كاش', NULL, NULL, '2026-12-18 16:12:34.819845', 2);


--
-- Data for Name: permissions; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.permissions VALUES (1, 'pos_access', 'Access to Point of Sale', 'POS', 1);
INSERT INTO public.permissions VALUES (2, 'inventory_edit', 'Edit Inventory items', 'Inventory', 1);
INSERT INTO public.permissions VALUES (3, 'stock_transfer_approve', 'Approve stock transfers', 'Transfers', 1);
INSERT INTO public.permissions VALUES (5, 'expenses_manage', 'Manage expenses', 'Expenses', 1);
INSERT INTO public.permissions VALUES (6, 'system_settings', 'Manage system settings', 'Settings', 1);
INSERT INTO public.permissions VALUES (7, 'MANAGE_WAREHOUSES_ADD', 'إضافة مخزن جديد', 'Warehouses & Inventory / إدارة المخازن والمخزون', 1);
INSERT INTO public.permissions VALUES (8, 'MANAGE_WAREHOUSES_EDIT', 'تعديل بيانات المخزن', 'Warehouses & Inventory / إدارة المخازن والمخزون', 1);
INSERT INTO public.permissions VALUES (9, 'MANAGE_WAREHOUSES_DELETE', 'حذف مخزن', 'Warehouses & Inventory / إدارة المخازن والمخزون', 1);
INSERT INTO public.permissions VALUES (10, 'DOWNLOAD_INVENTORY_AUDIT', 'تحميل تقرير الجرد', 'Warehouses & Inventory / إدارة المخازن والمخزون', 1);
INSERT INTO public.permissions VALUES (11, 'PRINT_OFFICIAL_DECLARATION', 'طباعة الإقرار / التقرير', 'Warehouses & Inventory / إدارة المخازن والمخزون', 1);
INSERT INTO public.permissions VALUES (12, 'VIEW_STOCK_QUANTITY_AND_PRICES', 'عرض كميات وأسعار البضاعة والقيمة المالية', 'Warehouses & Inventory / إدارة المخازن والمخزون', 1);
INSERT INTO public.permissions VALUES (13, 'VIEW_INVENTORY_CARD', 'عرض كارت المخزون والدخول لصفحة المخزون', 'Inventory', 1);
INSERT INTO public.permissions VALUES (15, 'CREATE_DOCTOR', 'إضافة طبيب جديد', 'Doctors', 1);
INSERT INTO public.permissions VALUES (16, 'EDIT_DOCTOR', 'تعديل بيانات طبيب', 'Doctors', 1);
INSERT INTO public.permissions VALUES (17, 'DELETE_DOCTOR', 'حذف طبيب', 'Doctors', 1);
INSERT INTO public.permissions VALUES (18, 'CREATE_PHARMACY', 'إضافة صيدلية جديدة', 'Pharmacies', 1);
INSERT INTO public.permissions VALUES (19, 'EDIT_PHARMACY', 'تعديل بيانات صيدلية', 'Pharmacies', 1);
INSERT INTO public.permissions VALUES (20, 'DELETE_PHARMACY', 'حذف صيدلية', 'Pharmacies', 1);
INSERT INTO public.permissions VALUES (21, 'can_manage_collections', 'إدارة وتحصيل المديونيات (Collections Access)', 'Collections', 1);
INSERT INTO public.permissions VALUES (22, 'can_manage_analytics', 'عرض وإدارة التقارير والتحليلات (Analytics Access)', 'Analytics', 1);
INSERT INTO public.permissions VALUES (38, 'can_manage_staff', 'إدارة الموظفين والكادر (Staff Directory Access)', 'Staff', 1);


--
-- Data for Name: retail_shifts; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.retail_shifts VALUES (1, 'CLOSED', '2026-09-08 13:41:29.939507', '2026-08-22 19:31:53.591682', 1);
INSERT INTO public.retail_shifts VALUES (2, 'CLOSED', '2026-10-03 16:12:10.807269', '2026-10-03 16:11:08.515363', 1);
INSERT INTO public.retail_shifts VALUES (3, 'CLOSED', '2026-10-14 23:09:27.374087', '2026-10-14 22:56:50.170792', 2);
INSERT INTO public.retail_shifts VALUES (4, 'CLOSED', '2026-11-02 18:00:54.491374', '2026-11-02 17:59:52.389993', 2);
INSERT INTO public.retail_shifts VALUES (5, 'CLOSED', '2026-11-10 20:15:14.363021', '2026-11-10 19:47:17.216835', 2);
INSERT INTO public.retail_shifts VALUES (6, 'CLOSED', '2026-11-20 20:44:48.23031', '2026-11-20 20:43:38.002401', 2);
INSERT INTO public.retail_shifts VALUES (7, 'CLOSED', '2026-12-22 00:17:16.658222', '2026-11-20 20:54:52.227034', 2);
INSERT INTO public.retail_shifts VALUES (8, 'OPEN', NULL, '2026-12-22 00:17:29.703478', 2);
INSERT INTO public.retail_shifts VALUES (9, 'OPEN', NULL, '2026-12-22 00:44:45.472932', 1);


--
-- Data for Name: retail_sales; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.retail_sales VALUES (1, 3, 500.00, 100.00, '2026-10-14 23:09:22.029836', 2, NULL, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (2, 4, 3750.00, 750.00, '2026-11-02 18:00:35.462709', 2, NULL, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (3, 5, 275.00, 112.50, '2026-11-10 19:47:46.032938', 2, NULL, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (4, 6, 3.00, 0.50, '2026-11-20 20:44:43.859873', 2, NULL, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (5, 7, 40.00, -10.00, '2026-12-21 19:31:50.641604', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (6, 7, 290.00, 185.00, '2026-12-21 19:39:46.284145', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (7, 7, 1.00, -1.50, '2026-12-21 19:43:46.517783', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (8, 7, 2.00, -0.50, '2026-12-21 19:49:28.973804', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (9, 7, 252.00, 149.50, '2026-12-21 19:54:39.420502', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (10, 7, 250.00, 150.00, '2026-12-22 00:06:30.361728', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (11, 7, 250.00, 150.00, '2026-12-22 00:12:21.218579', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (12, 8, 250.00, 150.00, '2026-12-22 00:17:46.669879', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (13, 8, 250.00, 150.00, '2026-12-22 00:26:54.95885', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (14, 8, 250.00, 150.00, '2026-12-22 00:32:48.982478', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (15, 8, 250.00, 150.00, '2026-12-22 00:35:24.66456', 2, 4, 'cash', 0.00, NULL, 0.00);
INSERT INTO public.retail_sales VALUES (16, 9, 250.00, 50.00, '2026-12-22 00:45:03.763216', 1, 7, 'cash', 0.00, NULL, 0.00);


--
-- Data for Name: retail_sale_items; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.retail_sale_items VALUES (1, 1, 8, 2, 200.00, 250.00, 100.00, 2, 0, NULL, 400.00);
INSERT INTO public.retail_sale_items VALUES (2, 2, 8, 15, 200.00, 250.00, 750.00, 2, 0, NULL, 3000.00);
INSERT INTO public.retail_sale_items VALUES (3, 3, 12, 5, 2.50, 5.00, 12.50, 2, 0, NULL, 12.50);
INSERT INTO public.retail_sale_items VALUES (4, 3, 9, 1, 150.00, 250.00, 100.00, 2, 0, NULL, 150.00);
INSERT INTO public.retail_sale_items VALUES (5, 4, 12, 1, 2.50, 3.00, 0.50, 2, 0, NULL, 2.50);
INSERT INTO public.retail_sale_items VALUES (6, 5, 12, 20, 2.50, 2.00, -10.00, 2, 0, 19, 50.00);
INSERT INTO public.retail_sale_items VALUES (7, 6, 12, 2, 2.50, 20.00, 35.00, 2, 0, 19, 5.00);
INSERT INTO public.retail_sale_items VALUES (8, 6, 9, 1, 100.00, 250.00, 150.00, 2, 0, 19, 100.00);
INSERT INTO public.retail_sale_items VALUES (9, 7, 12, 1, 2.50, 1.00, -1.50, 2, 0, 19, 2.50);
INSERT INTO public.retail_sale_items VALUES (10, 8, 12, 1, 2.50, 2.00, -0.50, 2, 0, 19, 2.50);
INSERT INTO public.retail_sale_items VALUES (11, 9, 9, 1, 100.00, 250.00, 150.00, 2, 0, 19, 100.00);
INSERT INTO public.retail_sale_items VALUES (12, 9, 12, 1, 2.50, 2.00, -0.50, 2, 0, 19, 2.50);
INSERT INTO public.retail_sale_items VALUES (13, 10, 9, 1, 100.00, 250.00, 150.00, 2, 0, 19, 100.00);
INSERT INTO public.retail_sale_items VALUES (14, 11, 9, 1, 100.00, 250.00, 150.00, 2, 0, 19, 100.00);
INSERT INTO public.retail_sale_items VALUES (15, 12, 9, 1, 100.00, 250.00, 150.00, 2, 0, 19, 100.00);
INSERT INTO public.retail_sale_items VALUES (16, 13, 9, 1, 100.00, 250.00, 150.00, 2, 0, 19, 100.00);
INSERT INTO public.retail_sale_items VALUES (17, 14, 9, 1, 100.00, 250.00, 150.00, 2, 0, 19, 100.00);
INSERT INTO public.retail_sale_items VALUES (18, 15, 9, 1, 100.00, 250.00, 150.00, 2, 0, 19, 100.00);
INSERT INTO public.retail_sale_items VALUES (19, 16, 8, 1, 200.00, 250.00, 50.00, 1, 0, 18, 200.00);


--
-- Data for Name: returns; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: return_items; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.schema_migrations VALUES (1, '001_initial_rbac.js', '2026-11-20 21:24:09.878286+02');
INSERT INTO public.schema_migrations VALUES (2, '002_branch_scoping.js', '2026-11-20 21:24:09.915718+02');
INSERT INTO public.schema_migrations VALUES (3, '003_stock_transfers.js', '2026-11-20 21:24:09.921089+02');
INSERT INTO public.schema_migrations VALUES (4, '004_returns_system.js', '2026-11-20 21:24:09.924923+02');
INSERT INTO public.schema_migrations VALUES (5, '005_warehouse_permissions.js', '2026-11-20 21:24:09.933752+02');
INSERT INTO public.schema_migrations VALUES (6, '006_doctor_pharmacy_permissions.js', '2026-11-20 21:24:09.938523+02');
INSERT INTO public.schema_migrations VALUES (7, '007_collections_permission.js', '2026-11-20 21:24:09.940886+02');
INSERT INTO public.schema_migrations VALUES (8, '008_analytics_permission.js', '2026-11-20 21:24:09.942799+02');
INSERT INTO public.schema_migrations VALUES (9, '009_auth_credentials.js', '2026-11-20 21:24:09.95373+02');
INSERT INTO public.schema_migrations VALUES (10, '010_inventory_permission.js', '2026-11-20 21:24:09.955696+02');
INSERT INTO public.schema_migrations VALUES (11, '011_warehouses_isolation.js', '2026-11-20 21:24:09.959708+02');
INSERT INTO public.schema_migrations VALUES (12, '012_strict_isolation.js', '2026-11-20 21:24:09.988935+02');
INSERT INTO public.schema_migrations VALUES (13, '013_missing_branch_columns.js', '2026-11-20 21:24:10.00572+02');
INSERT INTO public.schema_migrations VALUES (14, '014_supplier_payments.js', '2026-11-20 21:24:10.009551+02');
INSERT INTO public.schema_migrations VALUES (15, '015_supplier_soft_delete.js', '2026-11-20 21:24:10.012363+02');
INSERT INTO public.schema_migrations VALUES (16, '016_batch_thresholds.js', '2026-11-20 21:24:10.015215+02');
INSERT INTO public.schema_migrations VALUES (17, '017_return_reason_columns.js', '2026-11-20 21:24:10.017412+02');
INSERT INTO public.schema_migrations VALUES (18, '018_fifo_batch_cost_layers.js', '2026-12-18 15:59:33.884461+02');
INSERT INTO public.schema_migrations VALUES (19, '019_remove_warehouse_capacity.js', '2026-12-18 15:59:33.888564+02');
INSERT INTO public.schema_migrations VALUES (20, '020_staff_permission.js', '2026-12-18 16:27:58.113345+02');
INSERT INTO public.schema_migrations VALUES (21, '021_retail_receipt_fields.js', '2026-12-21 19:28:39.479536+02');


--
-- Data for Name: staff_permissions; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.staff_permissions VALUES (5, 'EDIT_DOCTOR', 1);
INSERT INTO public.staff_permissions VALUES (5, 'expenses_manage', 1);
INSERT INTO public.staff_permissions VALUES (5, 'inventory_edit', 1);
INSERT INTO public.staff_permissions VALUES (5, 'VIEW_INVENTORY_CARD', 1);
INSERT INTO public.staff_permissions VALUES (5, 'pos_access', 1);
INSERT INTO public.staff_permissions VALUES (5, 'system_settings', 1);
INSERT INTO public.staff_permissions VALUES (5, 'stock_transfer_approve', 1);
INSERT INTO public.staff_permissions VALUES (5, 'MANAGE_WAREHOUSES_ADD', 1);
INSERT INTO public.staff_permissions VALUES (5, 'MANAGE_WAREHOUSES_EDIT', 1);
INSERT INTO public.staff_permissions VALUES (5, 'MANAGE_WAREHOUSES_DELETE', 1);
INSERT INTO public.staff_permissions VALUES (5, 'DOWNLOAD_INVENTORY_AUDIT', 1);
INSERT INTO public.staff_permissions VALUES (5, 'PRINT_OFFICIAL_DECLARATION', 1);
INSERT INTO public.staff_permissions VALUES (5, 'VIEW_STOCK_QUANTITY_AND_PRICES', 1);
INSERT INTO public.staff_permissions VALUES (5, 'can_manage_analytics', 1);
INSERT INTO public.staff_permissions VALUES (7, 'can_manage_collections', 1);
INSERT INTO public.staff_permissions VALUES (7, 'CREATE_DOCTOR', 1);
INSERT INTO public.staff_permissions VALUES (7, 'EDIT_DOCTOR', 1);
INSERT INTO public.staff_permissions VALUES (7, 'DELETE_DOCTOR', 1);
INSERT INTO public.staff_permissions VALUES (7, 'expenses_manage', 1);
INSERT INTO public.staff_permissions VALUES (7, 'inventory_edit', 1);
INSERT INTO public.staff_permissions VALUES (7, 'VIEW_INVENTORY_CARD', 1);
INSERT INTO public.staff_permissions VALUES (7, 'CREATE_PHARMACY', 1);
INSERT INTO public.staff_permissions VALUES (7, 'EDIT_PHARMACY', 1);
INSERT INTO public.staff_permissions VALUES (7, 'DELETE_PHARMACY', 1);
INSERT INTO public.staff_permissions VALUES (7, 'pos_access', 1);
INSERT INTO public.staff_permissions VALUES (7, 'system_settings', 1);
INSERT INTO public.staff_permissions VALUES (7, 'stock_transfer_approve', 1);
INSERT INTO public.staff_permissions VALUES (7, 'MANAGE_WAREHOUSES_ADD', 1);
INSERT INTO public.staff_permissions VALUES (7, 'MANAGE_WAREHOUSES_EDIT', 1);
INSERT INTO public.staff_permissions VALUES (7, 'MANAGE_WAREHOUSES_DELETE', 1);
INSERT INTO public.staff_permissions VALUES (7, 'DOWNLOAD_INVENTORY_AUDIT', 1);
INSERT INTO public.staff_permissions VALUES (7, 'PRINT_OFFICIAL_DECLARATION', 1);
INSERT INTO public.staff_permissions VALUES (7, 'VIEW_STOCK_QUANTITY_AND_PRICES', 1);
INSERT INTO public.staff_permissions VALUES (6, 'MANAGE_WAREHOUSES_ADD', 1);
INSERT INTO public.staff_permissions VALUES (6, 'MANAGE_WAREHOUSES_EDIT', 1);
INSERT INTO public.staff_permissions VALUES (6, 'MANAGE_WAREHOUSES_DELETE', 1);
INSERT INTO public.staff_permissions VALUES (6, 'DOWNLOAD_INVENTORY_AUDIT', 1);
INSERT INTO public.staff_permissions VALUES (6, 'PRINT_OFFICIAL_DECLARATION', 1);
INSERT INTO public.staff_permissions VALUES (6, 'VIEW_STOCK_QUANTITY_AND_PRICES', 1);
INSERT INTO public.staff_permissions VALUES (6, 'CREATE_DOCTOR', 1);
INSERT INTO public.staff_permissions VALUES (6, 'EDIT_DOCTOR', 1);
INSERT INTO public.staff_permissions VALUES (6, 'DELETE_DOCTOR', 1);
INSERT INTO public.staff_permissions VALUES (6, 'CREATE_PHARMACY', 1);
INSERT INTO public.staff_permissions VALUES (6, 'EDIT_PHARMACY', 1);
INSERT INTO public.staff_permissions VALUES (6, 'DELETE_PHARMACY', 1);
INSERT INTO public.staff_permissions VALUES (6, 'can_manage_collections', 1);
INSERT INTO public.staff_permissions VALUES (6, 'can_manage_analytics', 1);
INSERT INTO public.staff_permissions VALUES (6, 'VIEW_INVENTORY_CARD', 1);
INSERT INTO public.staff_permissions VALUES (4, 'can_manage_analytics', 1);
INSERT INTO public.staff_permissions VALUES (4, 'can_manage_collections', 1);
INSERT INTO public.staff_permissions VALUES (4, 'CREATE_DOCTOR', 1);
INSERT INTO public.staff_permissions VALUES (4, 'EDIT_DOCTOR', 1);
INSERT INTO public.staff_permissions VALUES (4, 'DELETE_DOCTOR', 1);
INSERT INTO public.staff_permissions VALUES (4, 'expenses_manage', 1);
INSERT INTO public.staff_permissions VALUES (4, 'inventory_edit', 1);
INSERT INTO public.staff_permissions VALUES (4, 'VIEW_INVENTORY_CARD', 1);
INSERT INTO public.staff_permissions VALUES (4, 'pos_access', 1);
INSERT INTO public.staff_permissions VALUES (4, 'system_settings', 1);
INSERT INTO public.staff_permissions VALUES (4, 'stock_transfer_approve', 1);
INSERT INTO public.staff_permissions VALUES (4, 'MANAGE_WAREHOUSES_ADD', 1);
INSERT INTO public.staff_permissions VALUES (4, 'MANAGE_WAREHOUSES_EDIT', 1);
INSERT INTO public.staff_permissions VALUES (4, 'MANAGE_WAREHOUSES_DELETE', 1);
INSERT INTO public.staff_permissions VALUES (4, 'DOWNLOAD_INVENTORY_AUDIT', 1);
INSERT INTO public.staff_permissions VALUES (4, 'PRINT_OFFICIAL_DECLARATION', 1);
INSERT INTO public.staff_permissions VALUES (4, 'VIEW_STOCK_QUANTITY_AND_PRICES', 1);
INSERT INTO public.staff_permissions VALUES (6, 'can_manage_staff', 1);


--
-- Data for Name: stock_audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: stock_transfers; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: stock_transfer_items; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: supplier_payments; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.supplier_payments VALUES (1, 12, 500.00, 'cash', 'PAY-MVLC8OYH', 'Test payment from analytics', 2, '2026-10-23 22:03:33.211352');
INSERT INTO public.supplier_payments VALUES (2, 12, 2000.00, 'cash', 'PAY-MVLCBPZL', NULL, 2, '2026-10-23 22:05:54.538881');
INSERT INTO public.supplier_payments VALUES (3, 12, 2000000.00, 'cash', 'PAY-MX0D2HKD', NULL, 2, '2026-11-28 14:02:58.375721');


--
-- Data for Name: supplier_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.supplier_transactions VALUES (1, NULL, 1, 4000.00, 'IMPORT_CHARGE', '2026-08-21 22:24:01.324358', 1);
INSERT INTO public.supplier_transactions VALUES (2, NULL, 2, 2000.00, 'IMPORT_CHARGE', '2026-08-24 23:15:58.499008', 1);
INSERT INTO public.supplier_transactions VALUES (3, NULL, 3, 3000.00, 'IMPORT_CHARGE', '2026-08-24 23:46:19.954718', 1);
INSERT INTO public.supplier_transactions VALUES (4, 12, 8, 2500.00, 'IMPORT_CHARGE', '2026-09-08 13:20:23.767881', 2);
INSERT INTO public.supplier_transactions VALUES (5, 12, 9, 2000.00, 'IMPORT_CHARGE', '2026-10-14 22:58:26.103614', 2);
INSERT INTO public.supplier_transactions VALUES (6, 12, 10, 1000.00, 'IMPORT_CHARGE', '2026-10-14 23:12:50.385723', 2);
INSERT INTO public.supplier_transactions VALUES (7, 12, 11, 125000.00, 'IMPORT_CHARGE', '2026-11-02 17:52:59.812227', 2);
INSERT INTO public.supplier_transactions VALUES (8, 13, 12, 1500.00, 'IMPORT_CHARGE', '2026-11-06 16:09:18.529521', 1);
INSERT INTO public.supplier_transactions VALUES (9, 13, 13, 3000.00, 'IMPORT_CHARGE', '2026-11-06 16:09:18.529521', 1);
INSERT INTO public.supplier_transactions VALUES (10, 13, 14, 10000.00, 'IMPORT_CHARGE', '2026-11-06 16:09:18.529521', 1);
INSERT INTO public.supplier_transactions VALUES (11, 12, 15, 30.00, 'IMPORT_CHARGE', '2026-11-20 20:47:02.846575', 2);


--
-- Data for Name: transfer_logs; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Name: branches_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.branches_id_seq', 2, true);


--
-- Name: client_transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.client_transactions_id_seq', 18, true);


--
-- Name: doctors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctors_id_seq', 8, true);


--
-- Name: employee_withdrawals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.employee_withdrawals_id_seq', 1, false);


--
-- Name: import_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.import_logs_id_seq', 15, true);


--
-- Name: inventory_batch_allocations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.inventory_batch_allocations_id_seq', 14, true);


--
-- Name: local_suppliers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.local_suppliers_id_seq', 13, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_items_id_seq', 12, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orders_id_seq', 10, true);


--
-- Name: payments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payments_id_seq', 10, true);


--
-- Name: permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.permissions_id_seq', 38, true);


--
-- Name: pharmacies_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pharmacies_id_seq', 4, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.products_id_seq', 12, true);


--
-- Name: retail_sale_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.retail_sale_items_id_seq', 19, true);


--
-- Name: retail_sales_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.retail_sales_id_seq', 16, true);


--
-- Name: retail_shifts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.retail_shifts_id_seq', 9, true);


--
-- Name: return_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.return_items_id_seq', 2, true);


--
-- Name: returns_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.returns_id_seq', 2, true);


--
-- Name: schema_migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.schema_migrations_id_seq', 21, true);


--
-- Name: staff_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.staff_id_seq', 7, true);


--
-- Name: stock_audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stock_audit_logs_id_seq', 1, false);


--
-- Name: stock_transfer_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stock_transfer_items_id_seq', 1, false);


--
-- Name: stock_transfers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stock_transfers_id_seq', 1, false);


--
-- Name: supplier_payments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.supplier_payments_id_seq', 3, true);


--
-- Name: supplier_transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.supplier_transactions_id_seq', 11, true);


--
-- Name: transfer_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.transfer_logs_id_seq', 1, false);


--
-- Name: uom_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.uom_id_seq', 8, true);


--
-- Name: warehouse_inventory_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.warehouse_inventory_id_seq', 22, true);


--
-- Name: warehouses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.warehouses_id_seq', 29, true);


--
-- PostgreSQL database dump complete
--


