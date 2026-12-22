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


