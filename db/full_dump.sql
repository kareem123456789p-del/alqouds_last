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

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: branches; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.branches (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    address text,
    phone character varying(50),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    branch_id integer DEFAULT 1
);


--
-- Name: branches_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.branches_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: branches_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.branches_id_seq OWNED BY public.branches.id;


--
-- Name: client_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.client_transactions (
    id integer NOT NULL,
    client_id integer,
    pharmacy_id integer,
    type character varying(50) DEFAULT NULL::character varying,
    amount numeric(12,2) DEFAULT 0.00 NOT NULL,
    reference_id integer,
    date timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1
);


--
-- Name: client_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.client_transactions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: client_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.client_transactions_id_seq OWNED BY public.client_transactions.id;


--
-- Name: doctors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctors (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    specialty character varying(100) DEFAULT NULL::character varying,
    phone character varying(50) DEFAULT NULL::character varying,
    email character varying(255) DEFAULT NULL::character varying,
    license_number character varying(100) DEFAULT NULL::character varying,
    status character varying(50) DEFAULT 'active'::character varying,
    location character varying(255) DEFAULT NULL::character varying,
    credit_limit numeric(10,2) DEFAULT 60000.00,
    total_debt numeric(10,2) DEFAULT 0.00 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1 NOT NULL,
    CONSTRAINT doctors_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'away'::character varying])::text[])))
);


--
-- Name: doctors_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctors_id_seq OWNED BY public.doctors.id;


--
-- Name: employee_withdrawals; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.employee_withdrawals (
    id integer NOT NULL,
    staff_id integer NOT NULL,
    amount numeric(10,2) NOT NULL,
    reason character varying(255) NOT NULL,
    category character varying(50) DEFAULT 'Personal'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1 NOT NULL
);


--
-- Name: employee_withdrawals_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.employee_withdrawals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: employee_withdrawals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.employee_withdrawals_id_seq OWNED BY public.employee_withdrawals.id;


--
-- Name: import_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.import_logs (
    id integer NOT NULL,
    product_id integer,
    warehouse_id integer,
    supplier_id integer,
    quantity integer DEFAULT 0 NOT NULL,
    unit_price numeric(10,2) DEFAULT 0.00 NOT NULL,
    returned_qty integer DEFAULT 0,
    return_reason character varying(255) DEFAULT NULL::character varying,
    status character varying(50) DEFAULT 'Active'::character varying,
    shipment_id character varying(100) DEFAULT NULL::character varying,
    invoice_image character varying(255) DEFAULT NULL::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1 NOT NULL,
    warehouse_inventory_id integer
);


--
-- Name: import_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.import_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: import_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.import_logs_id_seq OWNED BY public.import_logs.id;


--
-- Name: inventory_batch_allocations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventory_batch_allocations (
    id integer NOT NULL,
    source_type character varying(20) NOT NULL,
    source_id integer NOT NULL,
    source_item_id integer NOT NULL,
    branch_id integer NOT NULL,
    warehouse_id integer NOT NULL,
    product_id integer NOT NULL,
    inventory_id integer,
    qty integer NOT NULL,
    returned_qty integer DEFAULT 0 NOT NULL,
    unit_cost numeric(12,2) DEFAULT 0.00 NOT NULL,
    unit_selling_price numeric(12,2) DEFAULT 0.00 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT inventory_batch_allocations_qty_check CHECK ((qty > 0)),
    CONSTRAINT inventory_batch_allocations_returned_qty_check CHECK ((returned_qty >= 0)),
    CONSTRAINT inventory_batch_allocations_source_type_check CHECK (((source_type)::text = ANY ((ARRAY['retail_sale'::character varying, 'order'::character varying])::text[])))
);


--
-- Name: inventory_batch_allocations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inventory_batch_allocations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inventory_batch_allocations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inventory_batch_allocations_id_seq OWNED BY public.inventory_batch_allocations.id;


--
-- Name: local_suppliers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.local_suppliers (
    id integer NOT NULL,
    supplier_code character varying(20) DEFAULT NULL::character varying,
    company_name character varying(150) NOT NULL,
    contact_person character varying(100) DEFAULT NULL::character varying,
    phone character varying(30) DEFAULT NULL::character varying,
    city_area character varying(100) DEFAULT NULL::character varying,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1 NOT NULL,
    is_active boolean DEFAULT true
);


--
-- Name: local_suppliers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.local_suppliers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: local_suppliers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.local_suppliers_id_seq OWNED BY public.local_suppliers.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    id integer NOT NULL,
    order_id integer NOT NULL,
    product_id integer NOT NULL,
    warehouse_id integer,
    inventory_id integer,
    batch_no character varying(100) DEFAULT NULL::character varying,
    expiry_date date,
    qty integer DEFAULT 0 NOT NULL,
    returned_qty integer DEFAULT 0,
    return_reason character varying(255) DEFAULT NULL::character varying,
    base_price numeric(10,2) DEFAULT 0.00 NOT NULL,
    unit_price numeric(10,2) DEFAULT 0.00 NOT NULL,
    profit_margin numeric(5,2) DEFAULT 0.00,
    discount numeric(10,2) DEFAULT 0.00,
    tax numeric(10,2) DEFAULT 0.00,
    subtotal numeric(12,2) DEFAULT 0.00 NOT NULL,
    branch_id integer DEFAULT 1,
    cost_total numeric(12,2) DEFAULT 0.00,
    profit_amount numeric(12,2) DEFAULT 0.00,
    is_dispatched_allocated boolean DEFAULT false
);


--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    order_number character varying(50) DEFAULT NULL::character varying,
    client_id integer,
    pharmacy_id integer,
    warehouse_id integer,
    staff_id integer,
    expected_delivery date,
    total_amount numeric(12,2) DEFAULT 0.00 NOT NULL,
    status character varying(50) DEFAULT 'Pending'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1 NOT NULL,
    created_by integer
);


--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    id integer NOT NULL,
    client_id integer,
    pharmacy_id integer,
    amount numeric(12,2) NOT NULL,
    payment_method character varying(50) DEFAULT 'Cash'::character varying,
    reference_no character varying(100) DEFAULT NULL::character varying,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1
);


--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payments_id_seq OWNED BY public.payments.id;


--
-- Name: permissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.permissions (
    id integer NOT NULL,
    key character varying(100) NOT NULL,
    description text,
    category character varying(100) NOT NULL,
    branch_id integer DEFAULT 1
);


--
-- Name: permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.permissions_id_seq OWNED BY public.permissions.id;


--
-- Name: pharmacies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pharmacies (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    license_number character varying(100) DEFAULT NULL::character varying,
    contact_person character varying(100) DEFAULT NULL::character varying,
    area character varying(100) DEFAULT NULL::character varying,
    phone character varying(50) DEFAULT NULL::character varying,
    email character varying(255) DEFAULT NULL::character varying,
    status character varying(50) DEFAULT 'active'::character varying,
    credit_limit numeric(12,2) DEFAULT 20000.00,
    total_debt numeric(12,2) DEFAULT 0.00 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1 NOT NULL,
    CONSTRAINT pharmacies_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'pending'::character varying, 'suspended'::character varying])::text[])))
);


--
-- Name: pharmacies_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pharmacies_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pharmacies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pharmacies_id_seq OWNED BY public.pharmacies.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    sku character varying(50) DEFAULT NULL::character varying,
    category character varying(100) DEFAULT NULL::character varying,
    manufacturer character varying(100) DEFAULT NULL::character varying,
    quantity integer DEFAULT 0 NOT NULL,
    price numeric(10,2) DEFAULT 0.00 NOT NULL,
    purchase_price numeric(10,2) DEFAULT 0.00,
    expiry_date date,
    image_url character varying(255) DEFAULT NULL::character varying,
    base_uom_id integer,
    bulk_uom_id integer,
    conversion_factor numeric(10,4) DEFAULT 1.0000,
    is_deleted smallint DEFAULT 0 NOT NULL,
    is_active smallint DEFAULT 1 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1
);


--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: retail_sale_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.retail_sale_items (
    id integer NOT NULL,
    sale_id integer NOT NULL,
    product_id integer NOT NULL,
    qty integer NOT NULL,
    cost_price numeric(10,2) DEFAULT 0.00 NOT NULL,
    selling_price numeric(10,2) DEFAULT 0.00 NOT NULL,
    profit_amount numeric(12,2) DEFAULT 0.00 NOT NULL,
    branch_id integer DEFAULT 1,
    returned_qty integer DEFAULT 0,
    warehouse_id integer,
    cost_total numeric(12,2) DEFAULT 0.00
);


--
-- Name: retail_sale_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.retail_sale_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: retail_sale_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.retail_sale_items_id_seq OWNED BY public.retail_sale_items.id;


--
-- Name: retail_sales; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.retail_sales (
    id integer NOT NULL,
    shift_id integer NOT NULL,
    total_amount numeric(12,2) DEFAULT 0.00 NOT NULL,
    profit_amount numeric(12,2) DEFAULT 0.00 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1 NOT NULL,
    created_by integer,
    payment_method character varying(50) DEFAULT 'cash'::character varying,
    discount_amount numeric(12,2) DEFAULT 0.00 NOT NULL,
    amount_paid numeric(12,2) DEFAULT NULL::numeric,
    change_due numeric(12,2) DEFAULT 0.00 NOT NULL
);


--
-- Name: retail_sales_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.retail_sales_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: retail_sales_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.retail_sales_id_seq OWNED BY public.retail_sales.id;


--
-- Name: retail_shifts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.retail_shifts (
    id integer NOT NULL,
    status character varying(50) DEFAULT 'OPEN'::character varying NOT NULL,
    closed_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1 NOT NULL
);


--
-- Name: retail_shifts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.retail_shifts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: retail_shifts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.retail_shifts_id_seq OWNED BY public.retail_shifts.id;


--
-- Name: return_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.return_items (
    id integer NOT NULL,
    return_id integer NOT NULL,
    order_item_id integer,
    retail_sale_item_id integer,
    product_id integer NOT NULL,
    batch_id integer,
    qty integer NOT NULL,
    unit_price numeric(12,2) DEFAULT 0.00 NOT NULL,
    cost_price numeric(12,2) DEFAULT 0.00 NOT NULL,
    total numeric(12,2) DEFAULT 0.00 NOT NULL,
    profit_amount numeric(12,2) DEFAULT 0.00 NOT NULL,
    branch_id integer,
    created_at timestamp without time zone DEFAULT now(),
    cost_total numeric(12,2) DEFAULT 0.00,
    CONSTRAINT return_items_qty_check CHECK ((qty > 0))
);


--
-- Name: return_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.return_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: return_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.return_items_id_seq OWNED BY public.return_items.id;


--
-- Name: returns; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.returns (
    id integer NOT NULL,
    return_number character varying(50),
    order_id integer,
    retail_sale_id integer,
    branch_id integer NOT NULL,
    client_id integer,
    pharmacy_id integer,
    total_amount numeric(12,2) DEFAULT 0.00 NOT NULL,
    total_profit numeric(12,2) DEFAULT 0.00 NOT NULL,
    return_reason text,
    created_by integer,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: returns_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.returns_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: returns_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.returns_id_seq OWNED BY public.returns.id;


--
-- Name: schema_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schema_migrations (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    applied_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: schema_migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.schema_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: schema_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.schema_migrations_id_seq OWNED BY public.schema_migrations.id;


--
-- Name: staff; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.staff (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    role character varying(100) NOT NULL,
    phone character varying(50) DEFAULT NULL::character varying,
    email character varying(255) DEFAULT NULL::character varying,
    status character varying(50) DEFAULT 'active'::character varying,
    base_salary numeric(10,2) DEFAULT 0.00,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    registration_number character varying(100),
    password_hash text,
    branch_id integer DEFAULT 1,
    CONSTRAINT staff_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'leave'::character varying])::text[])))
);


--
-- Name: staff_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.staff_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: staff_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.staff_id_seq OWNED BY public.staff.id;


--
-- Name: staff_permissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.staff_permissions (
    staff_id integer NOT NULL,
    permission_key character varying(100) NOT NULL,
    branch_id integer DEFAULT 1
);


--
-- Name: stock_audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_audit_logs (
    id integer NOT NULL,
    branch_id integer NOT NULL,
    staff_id integer,
    action_type character varying(50) NOT NULL,
    item_id integer,
    batch_id integer,
    quantity_changed integer NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: stock_audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stock_audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stock_audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stock_audit_logs_id_seq OWNED BY public.stock_audit_logs.id;


--
-- Name: stock_transfer_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_transfer_items (
    id integer NOT NULL,
    transfer_id integer NOT NULL,
    item_id integer NOT NULL,
    batch_id integer NOT NULL,
    quantity integer NOT NULL,
    branch_id integer DEFAULT 1,
    CONSTRAINT stock_transfer_items_quantity_check CHECK ((quantity > 0))
);


--
-- Name: stock_transfer_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stock_transfer_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stock_transfer_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stock_transfer_items_id_seq OWNED BY public.stock_transfer_items.id;


--
-- Name: stock_transfers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_transfers (
    id integer NOT NULL,
    transfer_code character varying(50) NOT NULL,
    source_branch_id integer NOT NULL,
    destination_branch_id integer NOT NULL,
    status character varying(20) DEFAULT 'PENDING'::character varying,
    notes text,
    created_by_staff_id integer,
    processed_by_staff_id integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    branch_id integer DEFAULT 1,
    CONSTRAINT stock_transfers_status_check CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'IN_TRANSIT'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[])))
);


--
-- Name: stock_transfers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stock_transfers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stock_transfers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stock_transfers_id_seq OWNED BY public.stock_transfers.id;


--
-- Name: supplier_payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.supplier_payments (
    id integer NOT NULL,
    supplier_id integer NOT NULL,
    amount numeric(12,2) NOT NULL,
    payment_method character varying(50) DEFAULT 'cash'::character varying,
    reference_no character varying(100),
    notes text,
    branch_id integer NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: supplier_payments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.supplier_payments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: supplier_payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.supplier_payments_id_seq OWNED BY public.supplier_payments.id;


--
-- Name: supplier_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.supplier_transactions (
    id integer NOT NULL,
    supplier_id integer,
    import_log_id integer,
    total_amount numeric(12,2) DEFAULT 0.00 NOT NULL,
    transaction_type character varying(50) DEFAULT NULL::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer DEFAULT 1
);


--
-- Name: supplier_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.supplier_transactions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: supplier_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.supplier_transactions_id_seq OWNED BY public.supplier_transactions.id;


--
-- Name: transfer_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.transfer_logs (
    id integer NOT NULL,
    from_warehouse_id integer,
    to_warehouse_id integer,
    product_id integer NOT NULL,
    quantity integer NOT NULL,
    transferred_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    branch_id integer DEFAULT 1
);


--
-- Name: transfer_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.transfer_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: transfer_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.transfer_logs_id_seq OWNED BY public.transfer_logs.id;


--
-- Name: uom; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.uom (
    id integer NOT NULL,
    name character varying(50) NOT NULL,
    branch_id integer DEFAULT 1
);


--
-- Name: uom_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.uom_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: uom_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.uom_id_seq OWNED BY public.uom.id;


--
-- Name: warehouse_inventory; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.warehouse_inventory (
    id integer NOT NULL,
    warehouse_id integer NOT NULL,
    product_id integer NOT NULL,
    batch_number character varying(100) DEFAULT NULL::character varying,
    expiry_date date,
    current_stock integer DEFAULT 0 NOT NULL,
    qty_threshold integer DEFAULT 20 NOT NULL,
    expiry_month_threshold integer DEFAULT 3 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    unit_price numeric(10,2) DEFAULT 0.00,
    branch_id integer DEFAULT 1 NOT NULL,
    initial_stock integer DEFAULT 0
);


--
-- Name: warehouse_inventory_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.warehouse_inventory_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: warehouse_inventory_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.warehouse_inventory_id_seq OWNED BY public.warehouse_inventory.id;


--
-- Name: warehouses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.warehouses (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    location character varying(255) DEFAULT NULL::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    branch_id integer NOT NULL
);


--
-- Name: warehouses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.warehouses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: warehouses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.warehouses_id_seq OWNED BY public.warehouses.id;


--
-- Name: branches id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.branches ALTER COLUMN id SET DEFAULT nextval('public.branches_id_seq'::regclass);


--
-- Name: client_transactions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.client_transactions ALTER COLUMN id SET DEFAULT nextval('public.client_transactions_id_seq'::regclass);


--
-- Name: doctors id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors ALTER COLUMN id SET DEFAULT nextval('public.doctors_id_seq'::regclass);


--
-- Name: employee_withdrawals id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.employee_withdrawals ALTER COLUMN id SET DEFAULT nextval('public.employee_withdrawals_id_seq'::regclass);


--
-- Name: import_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.import_logs ALTER COLUMN id SET DEFAULT nextval('public.import_logs_id_seq'::regclass);


--
-- Name: inventory_batch_allocations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_batch_allocations ALTER COLUMN id SET DEFAULT nextval('public.inventory_batch_allocations_id_seq'::regclass);


--
-- Name: local_suppliers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.local_suppliers ALTER COLUMN id SET DEFAULT nextval('public.local_suppliers_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: payments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments ALTER COLUMN id SET DEFAULT nextval('public.payments_id_seq'::regclass);


--
-- Name: permissions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permissions ALTER COLUMN id SET DEFAULT nextval('public.permissions_id_seq'::regclass);


--
-- Name: pharmacies id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pharmacies ALTER COLUMN id SET DEFAULT nextval('public.pharmacies_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: retail_sale_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sale_items ALTER COLUMN id SET DEFAULT nextval('public.retail_sale_items_id_seq'::regclass);


--
-- Name: retail_sales id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sales ALTER COLUMN id SET DEFAULT nextval('public.retail_sales_id_seq'::regclass);


--
-- Name: retail_shifts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_shifts ALTER COLUMN id SET DEFAULT nextval('public.retail_shifts_id_seq'::regclass);


--
-- Name: return_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.return_items ALTER COLUMN id SET DEFAULT nextval('public.return_items_id_seq'::regclass);


--
-- Name: returns id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.returns ALTER COLUMN id SET DEFAULT nextval('public.returns_id_seq'::regclass);


--
-- Name: schema_migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations ALTER COLUMN id SET DEFAULT nextval('public.schema_migrations_id_seq'::regclass);


--
-- Name: staff id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff ALTER COLUMN id SET DEFAULT nextval('public.staff_id_seq'::regclass);


--
-- Name: stock_audit_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_audit_logs ALTER COLUMN id SET DEFAULT nextval('public.stock_audit_logs_id_seq'::regclass);


--
-- Name: stock_transfer_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfer_items ALTER COLUMN id SET DEFAULT nextval('public.stock_transfer_items_id_seq'::regclass);


--
-- Name: stock_transfers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfers ALTER COLUMN id SET DEFAULT nextval('public.stock_transfers_id_seq'::regclass);


--
-- Name: supplier_payments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supplier_payments ALTER COLUMN id SET DEFAULT nextval('public.supplier_payments_id_seq'::regclass);


--
-- Name: supplier_transactions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supplier_transactions ALTER COLUMN id SET DEFAULT nextval('public.supplier_transactions_id_seq'::regclass);


--
-- Name: transfer_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transfer_logs ALTER COLUMN id SET DEFAULT nextval('public.transfer_logs_id_seq'::regclass);


--
-- Name: uom id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.uom ALTER COLUMN id SET DEFAULT nextval('public.uom_id_seq'::regclass);


--
-- Name: warehouse_inventory id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_inventory ALTER COLUMN id SET DEFAULT nextval('public.warehouse_inventory_id_seq'::regclass);


--
-- Name: warehouses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouses ALTER COLUMN id SET DEFAULT nextval('public.warehouses_id_seq'::regclass);


--
-- Data for Name: branches; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.branches VALUES (1, 'القدس 1', NULL, NULL, true, '2026-08-22 21:11:33.403911', 1);
INSERT INTO public.branches VALUES (2, 'القدس 2', NULL, NULL, true, '2026-08-22 21:11:33.403911', 1);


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
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.doctors VALUES (8, 'حسام', 'جراحة عامة', '012525251', NULL, NULL, 'active', 'السيل ', 60000.00, 30.00, '2026-08-25 21:03:36.749246', 2);


--
-- Data for Name: employee_withdrawals; Type: TABLE DATA; Schema: public; Owner: -
--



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
-- Data for Name: local_suppliers; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.local_suppliers VALUES (12, 'LOC-0201', 'حسام', 'حسام', '0125556545', 'حسام', NULL, '2026-08-25 21:07:48.558075', '2026-08-25 21:07:48.558075', 2, true);
INSERT INTO public.local_suppliers VALUES (13, 'LOC-0201', 'علاء', 'hamada', '0105645842', 'cairo', NULL, '2026-11-06 14:54:56.535459', '2026-11-06 14:54:56.535459', 1, true);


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
-- Data for Name: pharmacies; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.pharmacies VALUES (4, 'ناجح', NULL, 'د ناجح', 'النفق', '01123346199', NULL, 'active', 40000.00, 4000.00, '2026-11-09 15:35:41.531953', 1);
INSERT INTO public.pharmacies VALUES (3, 'الامل', NULL, 'احمد النجار', 'السيل', '01155424966', NULL, 'active', 40000.00, 14500.00, '2026-09-19 13:53:17.066863', 2);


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
-- Data for Name: return_items; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: returns; Type: TABLE DATA; Schema: public; Owner: -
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
-- Data for Name: staff; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.staff VALUES (6, 'System Admin', 'ADMIN', NULL, NULL, 'active', 0.00, '2026-08-24 22:39:55.193042', '1000', '$2b$10$CNgMEl3DLlzLO3uDBspLCumKoI2/ADGhmw123LghbU3CZPlceESZK', 1);
INSERT INTO public.staff VALUES (5, 'pc ', '', NULL, NULL, 'active', 0.00, '2026-08-24 19:45:15.733662', '11111', '$2b$10$r0pLvr9saTcRHOEwAH4f4./h9XIIlhD9h.Qh.CNuKg/Hn.VV3Iyoq', 2);
INSERT INTO public.staff VALUES (7, 'اسلام ', 'DEPUTY_MANAGER', NULL, NULL, 'active', 0.00, '2026-08-24 23:12:35.603486', '11301', '$2b$10$D8oMmd7SYV0N2crYYBSrU.leq9MEK/8OMu1T95dUosLKzDs4asCWG', 1);
INSERT INTO public.staff VALUES (4, 'حسام فوزي ', 'DEPUTY_MANAGER', NULL, NULL, 'active', 0.00, '2026-08-22 22:07:18.157027', '11201', '$2b$10$CRiF56Zy6PsVXfFUx6nj6eX8bSdxTTLKP21OIWCHCZHsXsq42z2LC', 2);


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
-- Data for Name: stock_transfer_items; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: stock_transfers; Type: TABLE DATA; Schema: public; Owner: -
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
-- Data for Name: warehouses; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.warehouses VALUES (18, 'النفق', '1', '2026-09-08 12:36:24.70187', 1);
INSERT INTO public.warehouses VALUES (19, 'السيل', '1', '2026-09-08 12:37:03.421934', 2);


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
-- Name: branches branches_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.branches
    ADD CONSTRAINT branches_pkey PRIMARY KEY (id);


--
-- Name: client_transactions client_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.client_transactions
    ADD CONSTRAINT client_transactions_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- Name: employee_withdrawals employee_withdrawals_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.employee_withdrawals
    ADD CONSTRAINT employee_withdrawals_pkey PRIMARY KEY (id);


--
-- Name: import_logs import_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.import_logs
    ADD CONSTRAINT import_logs_pkey PRIMARY KEY (id);


--
-- Name: inventory_batch_allocations inventory_batch_allocations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_batch_allocations
    ADD CONSTRAINT inventory_batch_allocations_pkey PRIMARY KEY (id);


--
-- Name: local_suppliers local_suppliers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.local_suppliers
    ADD CONSTRAINT local_suppliers_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: permissions permissions_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_key_key UNIQUE (key);


--
-- Name: permissions permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);


--
-- Name: pharmacies pharmacies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pharmacies
    ADD CONSTRAINT pharmacies_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: retail_sale_items retail_sale_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sale_items
    ADD CONSTRAINT retail_sale_items_pkey PRIMARY KEY (id);


--
-- Name: retail_sales retail_sales_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sales
    ADD CONSTRAINT retail_sales_pkey PRIMARY KEY (id);


--
-- Name: retail_shifts retail_shifts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_shifts
    ADD CONSTRAINT retail_shifts_pkey PRIMARY KEY (id);


--
-- Name: return_items return_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.return_items
    ADD CONSTRAINT return_items_pkey PRIMARY KEY (id);


--
-- Name: returns returns_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.returns
    ADD CONSTRAINT returns_pkey PRIMARY KEY (id);


--
-- Name: returns returns_return_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.returns
    ADD CONSTRAINT returns_return_number_key UNIQUE (return_number);


--
-- Name: schema_migrations schema_migrations_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT schema_migrations_name_key UNIQUE (name);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (id);


--
-- Name: staff_permissions staff_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_permissions
    ADD CONSTRAINT staff_permissions_pkey PRIMARY KEY (staff_id, permission_key);


--
-- Name: staff staff_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT staff_pkey PRIMARY KEY (id);


--
-- Name: staff staff_registration_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT staff_registration_number_key UNIQUE (registration_number);


--
-- Name: stock_audit_logs stock_audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_audit_logs
    ADD CONSTRAINT stock_audit_logs_pkey PRIMARY KEY (id);


--
-- Name: stock_transfer_items stock_transfer_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfer_items
    ADD CONSTRAINT stock_transfer_items_pkey PRIMARY KEY (id);


--
-- Name: stock_transfers stock_transfers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfers
    ADD CONSTRAINT stock_transfers_pkey PRIMARY KEY (id);


--
-- Name: stock_transfers stock_transfers_transfer_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfers
    ADD CONSTRAINT stock_transfers_transfer_code_key UNIQUE (transfer_code);


--
-- Name: supplier_payments supplier_payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supplier_payments
    ADD CONSTRAINT supplier_payments_pkey PRIMARY KEY (id);


--
-- Name: supplier_transactions supplier_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supplier_transactions
    ADD CONSTRAINT supplier_transactions_pkey PRIMARY KEY (id);


--
-- Name: transfer_logs transfer_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transfer_logs
    ADD CONSTRAINT transfer_logs_pkey PRIMARY KEY (id);


--
-- Name: uom uom_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.uom
    ADD CONSTRAINT uom_name_key UNIQUE (name);


--
-- Name: uom uom_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.uom
    ADD CONSTRAINT uom_pkey PRIMARY KEY (id);


--
-- Name: warehouse_inventory warehouse_inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_inventory
    ADD CONSTRAINT warehouse_inventory_pkey PRIMARY KEY (id);


--
-- Name: warehouses warehouses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouses
    ADD CONSTRAINT warehouses_pkey PRIMARY KEY (id);


--
-- Name: idx_client_transactions_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_client_transactions_branch ON public.client_transactions USING btree (branch_id);


--
-- Name: idx_doctors_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_doctors_branch ON public.doctors USING btree (branch_id);


--
-- Name: idx_doctors_branch_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_doctors_branch_id ON public.doctors USING btree (branch_id);


--
-- Name: idx_employee_withdrawals_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_employee_withdrawals_branch ON public.employee_withdrawals USING btree (branch_id);


--
-- Name: idx_employee_withdrawals_branch_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_employee_withdrawals_branch_id ON public.employee_withdrawals USING btree (branch_id);


--
-- Name: idx_iba_branch_product; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_iba_branch_product ON public.inventory_batch_allocations USING btree (branch_id, product_id);


--
-- Name: idx_iba_inventory; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_iba_inventory ON public.inventory_batch_allocations USING btree (inventory_id);


--
-- Name: idx_iba_source; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_iba_source ON public.inventory_batch_allocations USING btree (source_type, source_id, source_item_id);


--
-- Name: idx_import_logs_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_import_logs_branch ON public.import_logs USING btree (branch_id);


--
-- Name: idx_import_logs_branch_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_import_logs_branch_id ON public.import_logs USING btree (branch_id);


--
-- Name: idx_import_logs_wi_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_import_logs_wi_id ON public.import_logs USING btree (warehouse_inventory_id);


--
-- Name: idx_local_suppliers_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_local_suppliers_branch ON public.local_suppliers USING btree (branch_id);


--
-- Name: idx_local_suppliers_branch_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_local_suppliers_branch_id ON public.local_suppliers USING btree (branch_id);


--
-- Name: idx_local_suppliers_is_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_local_suppliers_is_active ON public.local_suppliers USING btree (is_active);


--
-- Name: idx_order_items_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_order_items_branch ON public.order_items USING btree (branch_id);


--
-- Name: idx_order_items_inventory_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_order_items_inventory_id ON public.order_items USING btree (inventory_id);


--
-- Name: idx_orders_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_branch ON public.orders USING btree (branch_id);


--
-- Name: idx_orders_branch_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_branch_id ON public.orders USING btree (branch_id);


--
-- Name: idx_orders_created_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_created_by ON public.orders USING btree (created_by);


--
-- Name: idx_payments_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payments_branch ON public.payments USING btree (branch_id);


--
-- Name: idx_pharmacies_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pharmacies_branch ON public.pharmacies USING btree (branch_id);


--
-- Name: idx_pharmacies_branch_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pharmacies_branch_id ON public.pharmacies USING btree (branch_id);


--
-- Name: idx_retail_sale_items_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_retail_sale_items_branch ON public.retail_sale_items USING btree (branch_id);


--
-- Name: idx_retail_sales_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_retail_sales_branch ON public.retail_sales USING btree (branch_id);


--
-- Name: idx_retail_sales_branch_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_retail_sales_branch_id ON public.retail_sales USING btree (branch_id);


--
-- Name: idx_retail_shifts_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_retail_shifts_branch ON public.retail_shifts USING btree (branch_id);


--
-- Name: idx_retail_shifts_branch_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_retail_shifts_branch_id ON public.retail_shifts USING btree (branch_id);


--
-- Name: idx_return_items_product; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_return_items_product ON public.return_items USING btree (product_id);


--
-- Name: idx_return_items_return_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_return_items_return_id ON public.return_items USING btree (return_id);


--
-- Name: idx_returns_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_returns_branch ON public.returns USING btree (branch_id);


--
-- Name: idx_returns_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_returns_created_at ON public.returns USING btree (created_at);


--
-- Name: idx_returns_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_returns_order ON public.returns USING btree (order_id);


--
-- Name: idx_stock_audit_logs_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_audit_logs_branch ON public.stock_audit_logs USING btree (branch_id);


--
-- Name: idx_stock_audit_logs_branch_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_audit_logs_branch_id ON public.stock_audit_logs USING btree (branch_id);


--
-- Name: idx_stock_transfer_items_transfer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_transfer_items_transfer ON public.stock_transfer_items USING btree (transfer_id);


--
-- Name: idx_stock_transfers_destination; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_transfers_destination ON public.stock_transfers USING btree (destination_branch_id);


--
-- Name: idx_stock_transfers_source; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_transfers_source ON public.stock_transfers USING btree (source_branch_id);


--
-- Name: idx_supplier_payments_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_supplier_payments_branch ON public.supplier_payments USING btree (branch_id);


--
-- Name: idx_supplier_payments_supplier; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_supplier_payments_supplier ON public.supplier_payments USING btree (supplier_id);


--
-- Name: idx_supplier_transactions_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_supplier_transactions_branch ON public.supplier_transactions USING btree (branch_id);


--
-- Name: idx_warehouse_inventory_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_warehouse_inventory_branch ON public.warehouse_inventory USING btree (branch_id);


--
-- Name: idx_warehouse_inventory_branch_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_warehouse_inventory_branch_id ON public.warehouse_inventory USING btree (branch_id);


--
-- Name: idx_warehouses_branch; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_warehouses_branch ON public.warehouses USING btree (branch_id);


--
-- Name: idx_wi_fifo_lookup; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_wi_fifo_lookup ON public.warehouse_inventory USING btree (branch_id, warehouse_id, product_id, created_at, id);


--
-- Name: client_transactions client_transactions_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.client_transactions
    ADD CONSTRAINT client_transactions_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.doctors(id) ON DELETE SET NULL;


--
-- Name: client_transactions client_transactions_pharmacy_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.client_transactions
    ADD CONSTRAINT client_transactions_pharmacy_id_fkey FOREIGN KEY (pharmacy_id) REFERENCES public.pharmacies(id) ON DELETE SET NULL;


--
-- Name: employee_withdrawals employee_withdrawals_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.employee_withdrawals
    ADD CONSTRAINT employee_withdrawals_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: client_transactions fk_client_transactions_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.client_transactions
    ADD CONSTRAINT fk_client_transactions_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: doctors fk_doctors_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT fk_doctors_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: doctors fk_doctors_branch_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT fk_doctors_branch_id FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: employee_withdrawals fk_employee_withdrawals_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.employee_withdrawals
    ADD CONSTRAINT fk_employee_withdrawals_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: employee_withdrawals fk_employee_withdrawals_branch_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.employee_withdrawals
    ADD CONSTRAINT fk_employee_withdrawals_branch_id FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: import_logs fk_import_logs_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.import_logs
    ADD CONSTRAINT fk_import_logs_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: import_logs fk_import_logs_branch_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.import_logs
    ADD CONSTRAINT fk_import_logs_branch_id FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: local_suppliers fk_local_suppliers_branch_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.local_suppliers
    ADD CONSTRAINT fk_local_suppliers_branch_id FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: order_items fk_order_items_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT fk_order_items_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: orders fk_orders_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT fk_orders_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: orders fk_orders_branch_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT fk_orders_branch_id FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: payments fk_payments_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payments_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: staff_permissions fk_permission; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_permissions
    ADD CONSTRAINT fk_permission FOREIGN KEY (permission_key) REFERENCES public.permissions(key) ON DELETE CASCADE;


--
-- Name: pharmacies fk_pharmacies_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pharmacies
    ADD CONSTRAINT fk_pharmacies_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: pharmacies fk_pharmacies_branch_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pharmacies
    ADD CONSTRAINT fk_pharmacies_branch_id FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: retail_sale_items fk_retail_sale_items_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sale_items
    ADD CONSTRAINT fk_retail_sale_items_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: retail_sales fk_retail_sales_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sales
    ADD CONSTRAINT fk_retail_sales_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: retail_sales fk_retail_sales_branch_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sales
    ADD CONSTRAINT fk_retail_sales_branch_id FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: retail_shifts fk_retail_shifts_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_shifts
    ADD CONSTRAINT fk_retail_shifts_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: retail_shifts fk_retail_shifts_branch_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_shifts
    ADD CONSTRAINT fk_retail_shifts_branch_id FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: staff_permissions fk_staff; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_permissions
    ADD CONSTRAINT fk_staff FOREIGN KEY (staff_id) REFERENCES public.staff(id) ON DELETE CASCADE;


--
-- Name: staff fk_staff_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff
    ADD CONSTRAINT fk_staff_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: stock_audit_logs fk_stock_audit_logs_branch_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_audit_logs
    ADD CONSTRAINT fk_stock_audit_logs_branch_id FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: supplier_transactions fk_supplier_transactions_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supplier_transactions
    ADD CONSTRAINT fk_supplier_transactions_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: warehouse_inventory fk_warehouse_inventory_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_inventory
    ADD CONSTRAINT fk_warehouse_inventory_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE RESTRICT;


--
-- Name: warehouse_inventory fk_warehouse_inventory_branch_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_inventory
    ADD CONSTRAINT fk_warehouse_inventory_branch_id FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: warehouses fk_warehouses_branch; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouses
    ADD CONSTRAINT fk_warehouses_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id);


--
-- Name: import_logs import_logs_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.import_logs
    ADD CONSTRAINT import_logs_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;


--
-- Name: import_logs import_logs_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.import_logs
    ADD CONSTRAINT import_logs_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.local_suppliers(id) ON DELETE SET NULL;


--
-- Name: import_logs import_logs_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.import_logs
    ADD CONSTRAINT import_logs_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(id) ON DELETE SET NULL;


--
-- Name: inventory_batch_allocations inventory_batch_allocations_inventory_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_batch_allocations
    ADD CONSTRAINT inventory_batch_allocations_inventory_id_fkey FOREIGN KEY (inventory_id) REFERENCES public.warehouse_inventory(id) ON DELETE SET NULL;


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(id) ON DELETE SET NULL;


--
-- Name: orders orders_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.doctors(id) ON DELETE SET NULL;


--
-- Name: orders orders_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.staff(id) ON DELETE SET NULL;


--
-- Name: orders orders_pharmacy_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pharmacy_id_fkey FOREIGN KEY (pharmacy_id) REFERENCES public.pharmacies(id) ON DELETE SET NULL;


--
-- Name: orders orders_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(id) ON DELETE SET NULL;


--
-- Name: payments payments_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.doctors(id) ON DELETE SET NULL;


--
-- Name: payments payments_pharmacy_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pharmacy_id_fkey FOREIGN KEY (pharmacy_id) REFERENCES public.pharmacies(id) ON DELETE SET NULL;


--
-- Name: products products_base_uom_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_base_uom_id_fkey FOREIGN KEY (base_uom_id) REFERENCES public.uom(id) ON DELETE SET NULL;


--
-- Name: products products_bulk_uom_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_bulk_uom_id_fkey FOREIGN KEY (bulk_uom_id) REFERENCES public.uom(id) ON DELETE SET NULL;


--
-- Name: retail_sale_items retail_sale_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sale_items
    ADD CONSTRAINT retail_sale_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE RESTRICT;


--
-- Name: retail_sale_items retail_sale_items_sale_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sale_items
    ADD CONSTRAINT retail_sale_items_sale_id_fkey FOREIGN KEY (sale_id) REFERENCES public.retail_sales(id) ON DELETE CASCADE;


--
-- Name: retail_sales retail_sales_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sales
    ADD CONSTRAINT retail_sales_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.staff(id) ON DELETE SET NULL;


--
-- Name: retail_sales retail_sales_shift_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.retail_sales
    ADD CONSTRAINT retail_sales_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES public.retail_shifts(id) ON DELETE CASCADE;


--
-- Name: return_items return_items_branch_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.return_items
    ADD CONSTRAINT return_items_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: return_items return_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.return_items
    ADD CONSTRAINT return_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: return_items return_items_return_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.return_items
    ADD CONSTRAINT return_items_return_id_fkey FOREIGN KEY (return_id) REFERENCES public.returns(id) ON DELETE CASCADE;


--
-- Name: returns returns_branch_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.returns
    ADD CONSTRAINT returns_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES public.branches(id) ON DELETE CASCADE;


--
-- Name: returns returns_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.returns
    ADD CONSTRAINT returns_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE SET NULL;


--
-- Name: returns returns_retail_sale_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.returns
    ADD CONSTRAINT returns_retail_sale_id_fkey FOREIGN KEY (retail_sale_id) REFERENCES public.retail_sales(id) ON DELETE SET NULL;


--
-- Name: stock_audit_logs stock_audit_logs_branch_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_audit_logs
    ADD CONSTRAINT stock_audit_logs_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES public.branches(id);


--
-- Name: stock_audit_logs stock_audit_logs_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_audit_logs
    ADD CONSTRAINT stock_audit_logs_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES public.staff(id);


--
-- Name: stock_transfer_items stock_transfer_items_transfer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfer_items
    ADD CONSTRAINT stock_transfer_items_transfer_id_fkey FOREIGN KEY (transfer_id) REFERENCES public.stock_transfers(id) ON DELETE CASCADE;


--
-- Name: stock_transfers stock_transfers_created_by_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfers
    ADD CONSTRAINT stock_transfers_created_by_staff_id_fkey FOREIGN KEY (created_by_staff_id) REFERENCES public.staff(id);


--
-- Name: stock_transfers stock_transfers_destination_branch_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfers
    ADD CONSTRAINT stock_transfers_destination_branch_id_fkey FOREIGN KEY (destination_branch_id) REFERENCES public.branches(id);


--
-- Name: stock_transfers stock_transfers_processed_by_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfers
    ADD CONSTRAINT stock_transfers_processed_by_staff_id_fkey FOREIGN KEY (processed_by_staff_id) REFERENCES public.staff(id);


--
-- Name: stock_transfers stock_transfers_source_branch_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfers
    ADD CONSTRAINT stock_transfers_source_branch_id_fkey FOREIGN KEY (source_branch_id) REFERENCES public.branches(id);


--
-- Name: supplier_transactions supplier_transactions_import_log_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supplier_transactions
    ADD CONSTRAINT supplier_transactions_import_log_id_fkey FOREIGN KEY (import_log_id) REFERENCES public.import_logs(id) ON DELETE SET NULL;


--
-- Name: supplier_transactions supplier_transactions_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supplier_transactions
    ADD CONSTRAINT supplier_transactions_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.local_suppliers(id) ON DELETE SET NULL;


--
-- Name: transfer_logs transfer_logs_from_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transfer_logs
    ADD CONSTRAINT transfer_logs_from_warehouse_id_fkey FOREIGN KEY (from_warehouse_id) REFERENCES public.warehouses(id) ON DELETE SET NULL;


--
-- Name: transfer_logs transfer_logs_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transfer_logs
    ADD CONSTRAINT transfer_logs_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: transfer_logs transfer_logs_to_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transfer_logs
    ADD CONSTRAINT transfer_logs_to_warehouse_id_fkey FOREIGN KEY (to_warehouse_id) REFERENCES public.warehouses(id) ON DELETE SET NULL;


--
-- Name: warehouse_inventory warehouse_inventory_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_inventory
    ADD CONSTRAINT warehouse_inventory_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: warehouse_inventory warehouse_inventory_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_inventory
    ADD CONSTRAINT warehouse_inventory_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--


