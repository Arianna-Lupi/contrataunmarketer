import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_comparacion_section_rows_cells_icon" AS ENUM('check', 'cross', 'none');
  CREATE TABLE "pages_blocks_hero_guarantees" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kicker" varchar,
  	"headline" varchar,
  	"headline_accent" varchar,
  	"subcopy" varchar,
  	"cta_primary_label" varchar,
  	"cta_primary_href" varchar DEFAULT '/contratar',
  	"cta_secondary_label" varchar,
  	"cta_secondary_href" varchar DEFAULT '#como-funciona',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_stats_band_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"suffix" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_stats_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_especialidades_section_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_especialidades_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section_number" varchar DEFAULT '01',
  	"section_label" varchar DEFAULT 'Especialidades',
  	"title" varchar,
  	"subtitle" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_proceso_section_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"time" varchar,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "pages_blocks_proceso_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section_number" varchar DEFAULT '02',
  	"section_label" varchar DEFAULT 'Proceso',
  	"title" varchar,
  	"subtitle" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_testimonios_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section_number" varchar DEFAULT '03',
  	"section_label" varchar DEFAULT 'Resultados',
  	"title" varchar,
  	"subtitle" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_comparacion_section_column_headers" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_comparacion_section_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"icon" "enum_pages_blocks_comparacion_section_rows_cells_icon" DEFAULT 'none'
  );
  
  CREATE TABLE "pages_blocks_comparacion_section_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"criterio" varchar
  );
  
  CREATE TABLE "pages_blocks_comparacion_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section_number" varchar DEFAULT '04',
  	"section_label" varchar DEFAULT 'Comparación',
  	"title" varchar,
  	"subtitle" varchar,
  	"criterio_column_label" varchar DEFAULT 'Criterio',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cta_final" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar,
  	"headline_accent" varchar,
  	"subcopy" varchar,
  	"cta_primary_label" varchar,
  	"cta_primary_href" varchar DEFAULT '/contratar',
  	"cta_secondary_label" varchar,
  	"cta_secondary_href" varchar DEFAULT '/aplica-como-experto',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "hero_guarantees" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "stats_band_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "stats_band" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "especialidades_section_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "especialidades_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "proceso_section_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "proceso_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "testimonios_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "comparacion_section_column_headers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "comparacion_section_rows_cells" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "comparacion_section_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "comparacion_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cta_final" DISABLE ROW LEVEL SECURITY;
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
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "pages_blocks_hero_guarantees" ADD CONSTRAINT "pages_blocks_hero_guarantees_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_band_stats" ADD CONSTRAINT "pages_blocks_stats_band_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stats_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_band" ADD CONSTRAINT "pages_blocks_stats_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_especialidades_section_tags" ADD CONSTRAINT "pages_blocks_especialidades_section_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_especialidades_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_especialidades_section" ADD CONSTRAINT "pages_blocks_especialidades_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_proceso_section_steps" ADD CONSTRAINT "pages_blocks_proceso_section_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_proceso_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_proceso_section" ADD CONSTRAINT "pages_blocks_proceso_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonios_section" ADD CONSTRAINT "pages_blocks_testimonios_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparacion_section_column_headers" ADD CONSTRAINT "pages_blocks_comparacion_section_column_headers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparacion_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparacion_section_rows_cells" ADD CONSTRAINT "pages_blocks_comparacion_section_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparacion_section_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparacion_section_rows" ADD CONSTRAINT "pages_blocks_comparacion_section_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparacion_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparacion_section" ADD CONSTRAINT "pages_blocks_comparacion_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta_final" ADD CONSTRAINT "pages_blocks_cta_final_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_guarantees_order_idx" ON "pages_blocks_hero_guarantees" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_guarantees_parent_id_idx" ON "pages_blocks_hero_guarantees" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_stats_band_stats_order_idx" ON "pages_blocks_stats_band_stats" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_band_stats_parent_id_idx" ON "pages_blocks_stats_band_stats" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_band_order_idx" ON "pages_blocks_stats_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_band_parent_id_idx" ON "pages_blocks_stats_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_band_path_idx" ON "pages_blocks_stats_band" USING btree ("_path");
  CREATE INDEX "pages_blocks_especialidades_section_tags_order_idx" ON "pages_blocks_especialidades_section_tags" USING btree ("_order");
  CREATE INDEX "pages_blocks_especialidades_section_tags_parent_id_idx" ON "pages_blocks_especialidades_section_tags" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_especialidades_section_order_idx" ON "pages_blocks_especialidades_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_especialidades_section_parent_id_idx" ON "pages_blocks_especialidades_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_especialidades_section_path_idx" ON "pages_blocks_especialidades_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_proceso_section_steps_order_idx" ON "pages_blocks_proceso_section_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_proceso_section_steps_parent_id_idx" ON "pages_blocks_proceso_section_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_proceso_section_order_idx" ON "pages_blocks_proceso_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_proceso_section_parent_id_idx" ON "pages_blocks_proceso_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_proceso_section_path_idx" ON "pages_blocks_proceso_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_testimonios_section_order_idx" ON "pages_blocks_testimonios_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonios_section_parent_id_idx" ON "pages_blocks_testimonios_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonios_section_path_idx" ON "pages_blocks_testimonios_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_comparacion_section_column_headers_order_idx" ON "pages_blocks_comparacion_section_column_headers" USING btree ("_order");
  CREATE INDEX "pages_blocks_comparacion_section_column_headers_parent_id_idx" ON "pages_blocks_comparacion_section_column_headers" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparacion_section_rows_cells_order_idx" ON "pages_blocks_comparacion_section_rows_cells" USING btree ("_order");
  CREATE INDEX "pages_blocks_comparacion_section_rows_cells_parent_id_idx" ON "pages_blocks_comparacion_section_rows_cells" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparacion_section_rows_order_idx" ON "pages_blocks_comparacion_section_rows" USING btree ("_order");
  CREATE INDEX "pages_blocks_comparacion_section_rows_parent_id_idx" ON "pages_blocks_comparacion_section_rows" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparacion_section_order_idx" ON "pages_blocks_comparacion_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_comparacion_section_parent_id_idx" ON "pages_blocks_comparacion_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparacion_section_path_idx" ON "pages_blocks_comparacion_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_cta_final_order_idx" ON "pages_blocks_cta_final" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_final_parent_id_idx" ON "pages_blocks_cta_final" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_final_path_idx" ON "pages_blocks_cta_final" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  DROP TYPE "public"."enum_comparacion_section_rows_cells_icon";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_comparacion_section_rows_cells_icon" AS ENUM('check', 'cross', 'none');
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
  
  ALTER TABLE "pages_blocks_hero_guarantees" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_stats_band_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_stats_band" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_especialidades_section_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_especialidades_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_proceso_section_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_proceso_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_testimonios_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_comparacion_section_column_headers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_comparacion_section_rows_cells" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_comparacion_section_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_comparacion_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_cta_final" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_hero_guarantees" CASCADE;
  DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_stats_band_stats" CASCADE;
  DROP TABLE "pages_blocks_stats_band" CASCADE;
  DROP TABLE "pages_blocks_especialidades_section_tags" CASCADE;
  DROP TABLE "pages_blocks_especialidades_section" CASCADE;
  DROP TABLE "pages_blocks_proceso_section_steps" CASCADE;
  DROP TABLE "pages_blocks_proceso_section" CASCADE;
  DROP TABLE "pages_blocks_testimonios_section" CASCADE;
  DROP TABLE "pages_blocks_comparacion_section_column_headers" CASCADE;
  DROP TABLE "pages_blocks_comparacion_section_rows_cells" CASCADE;
  DROP TABLE "pages_blocks_comparacion_section_rows" CASCADE;
  DROP TABLE "pages_blocks_comparacion_section" CASCADE;
  DROP TABLE "pages_blocks_cta_final" CASCADE;
  DROP TABLE "pages" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_pages_fk";
  
  DROP INDEX "payload_locked_documents_rels_pages_id_idx";
  ALTER TABLE "hero_guarantees" ADD CONSTRAINT "hero_guarantees_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stats_band_stats" ADD CONSTRAINT "stats_band_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."stats_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "especialidades_section_tags" ADD CONSTRAINT "especialidades_section_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."especialidades_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proceso_section_steps" ADD CONSTRAINT "proceso_section_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."proceso_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "comparacion_section_column_headers" ADD CONSTRAINT "comparacion_section_column_headers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."comparacion_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "comparacion_section_rows_cells" ADD CONSTRAINT "comparacion_section_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."comparacion_section_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "comparacion_section_rows" ADD CONSTRAINT "comparacion_section_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."comparacion_section"("id") ON DELETE cascade ON UPDATE no action;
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
  CREATE INDEX "comparacion_section_rows_parent_id_idx" ON "comparacion_section_rows" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "pages_id";
  DROP TYPE "public"."enum_pages_blocks_comparacion_section_rows_cells_icon";`)
}
