-- CreateTable
CREATE TABLE "TallerRepair" (
    "id" TEXT NOT NULL,
    "empresa_id" TEXT NOT NULL,
    "taller_id" TEXT NOT NULL,
    "numero_reparacion" TEXT,
    "cliente_nombre" TEXT,
    "cliente_telefono" TEXT,
    "cliente_dni" TEXT,
    "dispositivo" TEXT NOT NULL,
    "marca" TEXT,
    "modelo" TEXT,
    "problema_reportado" TEXT NOT NULL,
    "estado" "EstadoReparacion" NOT NULL DEFAULT 'INGRESADO',
    "prioridad" TEXT NOT NULL DEFAULT 'BAJA',
    "pagado" BOOLEAN NOT NULL DEFAULT false,
    "precio" DECIMAL(10,2),
    "descuento" DECIMAL(10,2),
    "tiene_garantia" BOOLEAN NOT NULL DEFAULT false,
    "garantia_meses" INTEGER,
    "fecha_ingreso" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_estimada" TIMESTAMP(3),
    "notas" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TallerRepair_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TallerRepair_empresa_id_idx" ON "TallerRepair"("empresa_id");

-- CreateIndex
CREATE INDEX "TallerRepair_taller_id_idx" ON "TallerRepair"("taller_id");

-- CreateIndex
CREATE INDEX "TallerRepair_estado_idx" ON "TallerRepair"("estado");

-- CreateIndex
CREATE INDEX "TallerRepair_created_at_idx" ON "TallerRepair"("created_at");

-- AddForeignKey
ALTER TABLE "TallerRepair" ADD CONSTRAINT "TallerRepair_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TallerRepair" ADD CONSTRAINT "TallerRepair_taller_id_fkey" FOREIGN KEY ("taller_id") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
