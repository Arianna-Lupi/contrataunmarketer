import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_especialistas_disponibilidad" AS ENUM('disponible', 'ocupado');
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "especialistas_skills" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "especialistas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"foto_id" integer,
  	"especialidad_id" integer NOT NULL,
  	"disponibilidad" "enum_especialistas_disponibilidad" DEFAULT 'disponible' NOT NULL,
  	"bio_corta" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "especialistas_id" integer;
  ALTER TABLE "especialistas_skills" ADD CONSTRAINT "especialistas_skills_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."especialistas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "especialistas" ADD CONSTRAINT "especialistas_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "especialistas" ADD CONSTRAINT "especialistas_especialidad_id_especialidades_id_fk" FOREIGN KEY ("especialidad_id") REFERENCES "public"."especialidades"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "especialistas_skills_order_idx" ON "especialistas_skills" USING btree ("_order");
  CREATE INDEX "especialistas_skills_parent_id_idx" ON "especialistas_skills" USING btree ("_parent_id");
  CREATE INDEX "especialistas_foto_idx" ON "especialistas" USING btree ("foto_id");
  CREATE INDEX "especialistas_especialidad_idx" ON "especialistas" USING btree ("especialidad_id");
  CREATE INDEX "especialistas_updated_at_idx" ON "especialistas" USING btree ("updated_at");
  CREATE INDEX "especialistas_created_at_idx" ON "especialistas" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_especialistas_fk" FOREIGN KEY ("especialistas_id") REFERENCES "public"."especialistas"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_especialistas_id_idx" ON "payload_locked_documents_rels" USING btree ("especialistas_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "especialistas_skills" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "especialistas" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "media" CASCADE;
  DROP TABLE "especialistas_skills" CASCADE;
  DROP TABLE "especialistas" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_media_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_especialistas_fk";
  
  DROP INDEX "payload_locked_documents_rels_media_id_idx";
  DROP INDEX "payload_locked_documents_rels_especialistas_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "media_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "especialistas_id";
  DROP TYPE "public"."enum_especialistas_disponibilidad";`)
}
