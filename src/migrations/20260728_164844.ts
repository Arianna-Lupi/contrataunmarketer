import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_comparacion_section_rows_cells_icon" AS ENUM('check', 'cross', 'none');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "especialidades" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" numeric NOT NULL,
  	"name" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "testimonios" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" numeric NOT NULL,
  	"result_label" varchar NOT NULL,
  	"quote" varchar NOT NULL,
  	"author_initials" varchar NOT NULL,
  	"author_name" varchar NOT NULL,
  	"author_role" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"especialidades_id" integer,
  	"testimonios_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "nav_footer_nav_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "nav_footer_footer_nav_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "nav_footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_prefix" varchar DEFAULT 'contrata',
  	"logo_accent" varchar DEFAULT 'unmarketer',
  	"cta_secondary_label" varchar DEFAULT 'Aplica como experto',
  	"cta_secondary_href" varchar DEFAULT '/aplica-como-experto',
  	"cta_primary_label" varchar DEFAULT 'Contratar ahora',
  	"cta_primary_href" varchar DEFAULT '/contratar',
  	"copyright_text" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "hero_guarantees" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "hero" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kicker" varchar,
  	"headline" varchar,
  	"headline_accent" varchar,
  	"subcopy" varchar,
  	"cta_primary_label" varchar,
  	"cta_primary_href" varchar DEFAULT '/contratar',
  	"cta_secondary_label" varchar,
  	"cta_secondary_href" varchar DEFAULT '#como-funciona',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "stats_band_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "stats_band" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "especialidades_section_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "especialidades_section" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_number" varchar DEFAULT '01',
  	"section_label" varchar DEFAULT 'Especialidades',
  	"title" varchar,
  	"subtitle" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "proceso_section_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"time" varchar,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "proceso_section" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_number" varchar DEFAULT '02',
  	"section_label" varchar DEFAULT 'Proceso',
  	"title" varchar,
  	"subtitle" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "testimonios_section" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_number" varchar DEFAULT '03',
  	"section_label" varchar DEFAULT 'Resultados',
  	"title" varchar,
  	"subtitle" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "comparacion_section_column_headers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "comparacion_section_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"icon" "enum_comparacion_section_rows_cells_icon" DEFAULT 'none'
  );
  
  CREATE TABLE "comparacion_section_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"criterio" varchar
  );
  
  CREATE TABLE "comparacion_section" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_number" varchar DEFAULT '04',
  	"section_label" varchar DEFAULT 'Comparación',
  	"title" varchar,
  	"subtitle" varchar,
  	"criterio_column_label" varchar DEFAULT 'Criterio',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "cta_final" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"headline" varchar,
  	"headline_accent" varchar,
  	"subcopy" varchar,
  	"cta_primary_label" varchar,
  	"cta_primary_href" varchar DEFAULT '/contratar',
  	"cta_secondary_label" varchar,
  	"cta_secondary_href" varchar DEFAULT '/aplica-como-experto',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_especialidades_fk" FOREIGN KEY ("especialidades_id") REFERENCES "public"."especialidades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonios_fk" FOREIGN KEY ("testimonios_id") REFERENCES "public"."testimonios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_footer_nav_links" ADD CONSTRAINT "nav_footer_nav_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nav_footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_footer_footer_nav_links" ADD CONSTRAINT "nav_footer_footer_nav_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nav_footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "hero_guarantees" ADD CONSTRAINT "hero_guarantees_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stats_band_stats" ADD CONSTRAINT "stats_band_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."stats_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "especialidades_section_tags" ADD CONSTRAINT "especialidades_section_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."especialidades_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proceso_section_steps" ADD CONSTRAINT "proceso_section_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."proceso_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "comparacion_section_column_headers" ADD CONSTRAINT "comparacion_section_column_headers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."comparacion_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "comparacion_section_rows_cells" ADD CONSTRAINT "comparacion_section_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."comparacion_section_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "comparacion_section_rows" ADD CONSTRAINT "comparacion_section_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."comparacion_section"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "especialidades_order_idx" ON "especialidades" USING btree ("order");
  CREATE INDEX "especialidades_updated_at_idx" ON "especialidades" USING btree ("updated_at");
  CREATE INDEX "especialidades_created_at_idx" ON "especialidades" USING btree ("created_at");
  CREATE UNIQUE INDEX "testimonios_order_idx" ON "testimonios" USING btree ("order");
  CREATE INDEX "testimonios_updated_at_idx" ON "testimonios" USING btree ("updated_at");
  CREATE INDEX "testimonios_created_at_idx" ON "testimonios" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_especialidades_id_idx" ON "payload_locked_documents_rels" USING btree ("especialidades_id");
  CREATE INDEX "payload_locked_documents_rels_testimonios_id_idx" ON "payload_locked_documents_rels" USING btree ("testimonios_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "nav_footer_nav_links_order_idx" ON "nav_footer_nav_links" USING btree ("_order");
  CREATE INDEX "nav_footer_nav_links_parent_id_idx" ON "nav_footer_nav_links" USING btree ("_parent_id");
  CREATE INDEX "nav_footer_footer_nav_links_order_idx" ON "nav_footer_footer_nav_links" USING btree ("_order");
  CREATE INDEX "nav_footer_footer_nav_links_parent_id_idx" ON "nav_footer_footer_nav_links" USING btree ("_parent_id");
  CREATE INDEX "hero_guarantees_order_idx" ON "hero_guarantees" USING btree ("_order");
  CREATE INDEX "hero_guarantees_parent_id_idx" ON "hero_guarantees" USING btree ("_parent_id");
  CREATE INDEX "stats_band_stats_order_idx" ON "stats_band_stats" USING btree ("_order");
  CREATE INDEX "stats_band_stats_parent_id_idx" ON "stats_band_stats" USING btree ("_parent_id");
  CREATE INDEX "especialidades_section_tags_order_idx" ON "especialidades_section_tags" USING btree ("_order");
  CREATE INDEX "especialidades_section_tags_parent_id_idx" ON "especialidades_section_tags" USING btree ("_parent_id");
  CREATE INDEX "proceso_section_steps_order_idx" ON "proceso_section_steps" USING btree ("_order");
  CREATE INDEX "proceso_section_steps_parent_id_idx" ON "proceso_section_steps" USING btree ("_parent_id");
  CREATE INDEX "comparacion_section_column_headers_order_idx" ON "comparacion_section_column_headers" USING btree ("_order");
  CREATE INDEX "comparacion_section_column_headers_parent_id_idx" ON "comparacion_section_column_headers" USING btree ("_parent_id");
  CREATE INDEX "comparacion_section_rows_cells_order_idx" ON "comparacion_section_rows_cells" USING btree ("_order");
  CREATE INDEX "comparacion_section_rows_cells_parent_id_idx" ON "comparacion_section_rows_cells" USING btree ("_parent_id");
  CREATE INDEX "comparacion_section_rows_order_idx" ON "comparacion_section_rows" USING btree ("_order");
  CREATE INDEX "comparacion_section_rows_parent_id_idx" ON "comparacion_section_rows" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "especialidades" CASCADE;
  DROP TABLE "testimonios" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "nav_footer_nav_links" CASCADE;
  DROP TABLE "nav_footer_footer_nav_links" CASCADE;
  DROP TABLE "nav_footer" CASCADE;
  DROP TABLE "hero_guarantees" CASCADE;
  DROP TABLE "hero" CASCADE;
  DROP TABLE "stats_band_stats" CASCADE;
  DROP TABLE "stats_band" CASCADE;
  DROP TABLE "especialidades_section_tags" CASCADE;
  DROP TABLE "especialidades_section" CASCADE;
  DROP TABLE "proceso_section_steps" CASCADE;
  DROP TABLE "proceso_section" CASCADE;
  DROP TABLE "testimonios_section" CASCADE;
  DROP TABLE "comparacion_section_column_headers" CASCADE;
  DROP TABLE "comparacion_section_rows_cells" CASCADE;
  DROP TABLE "comparacion_section_rows" CASCADE;
  DROP TABLE "comparacion_section" CASCADE;
  DROP TABLE "cta_final" CASCADE;
  DROP TYPE "public"."enum_comparacion_section_rows_cells_icon";`)
}
