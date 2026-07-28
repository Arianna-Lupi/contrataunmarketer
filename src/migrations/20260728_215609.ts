import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_aplicaciones_especialista_status" AS ENUM('nueva', 'revisada', 'aceptada', 'rechazada');
  CREATE TABLE "aplicaciones_especialista" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"especialidad_id" integer NOT NULL,
  	"email" varchar NOT NULL,
  	"portfolio_url" varchar NOT NULL,
  	"status" "enum_aplicaciones_especialista_status" DEFAULT 'nueva' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "aplicaciones_especialista_id" integer;
  ALTER TABLE "aplicaciones_especialista" ADD CONSTRAINT "aplicaciones_especialista_especialidad_id_especialidades_id_fk" FOREIGN KEY ("especialidad_id") REFERENCES "public"."especialidades"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "aplicaciones_especialista_especialidad_idx" ON "aplicaciones_especialista" USING btree ("especialidad_id");
  CREATE INDEX "aplicaciones_especialista_updated_at_idx" ON "aplicaciones_especialista" USING btree ("updated_at");
  CREATE INDEX "aplicaciones_especialista_created_at_idx" ON "aplicaciones_especialista" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_aplicaciones_especialista_fk" FOREIGN KEY ("aplicaciones_especialista_id") REFERENCES "public"."aplicaciones_especialista"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_aplicaciones_especialista__idx" ON "payload_locked_documents_rels" USING btree ("aplicaciones_especialista_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "aplicaciones_especialista" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "aplicaciones_especialista" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_aplicaciones_especialista_fk";
  
  DROP INDEX "payload_locked_documents_rels_aplicaciones_especialista__idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "aplicaciones_especialista_id";
  DROP TYPE "public"."enum_aplicaciones_especialista_status";`)
}
