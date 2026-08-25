import { motion } from 'framer-motion'
import { ArrowLeft, PieChart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCategories } from '../hooks/useCategories'
import { LoadingState } from '@/shared/components/async/LoadingState'
import { ErrorState } from '@/shared/components/async/ErrorState'
import { Button } from '@/shared/components/ui/button'
import CategoriesFilters from '../components/CategoriesFilters'
import CategoriesSummary from '../components/CategoriesSummary'
import CategoriesList from '../components/CategoriesList'

function CategoriesPage() {
  const navigate = useNavigate()
  const {
    loading, error, refetch,
    totalExpenses, categories,
    searchTerm, setSearchTerm,
    currentPage, setCurrentPage,
    filteredCategories, paginatedCategories, totalPages,
    topCategory, avgPerExpense,
    clearFilters, hasActiveFilters,
  } = useCategories()

  return (
    <div className="min-h-screen bg-background">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="p-6 max-w-7xl mx-auto space-y-6"
      >
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, duration: 0.3 }}
          className="flex items-center gap-4"
        >
          <Button
            variant="ghost"
            size="sm"
            className="h-9 w-9 p-0 text-muted-foreground hover:text-foreground"
            onClick={() => navigate('/expenses')}
          >
            <ArrowLeft size={18} />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Reporte por Categorías</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Desglose de gastos por categoría de negocio</p>
          </div>
        </motion.div>

        {error && (
          <ErrorState
            title="Error al cargar las categorías"
            message={error}
            onRetry={refetch}
          />
        )}

        {loading && !error && <LoadingState label="Cargando categorías..." />}

        {!loading && !error && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.35 }}
            >
              <CategoriesSummary
                categories={categories}
                totalExpenses={totalExpenses}
                topCategory={topCategory}
                avgPerExpense={avgPerExpense}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.35 }}
              className="grid grid-cols-1 lg:grid-cols-5 gap-6"
            >
              <div className="lg:col-span-2">
                <CategoriesSummary.DonutChart
                  categories={categories}
                  totalExpenses={totalExpenses}
                />
              </div>
              <div className="lg:col-span-3">
                <CategoriesFilters
                  searchTerm={searchTerm}
                  hasActiveFilters={hasActiveFilters}
                  onSearchChange={setSearchTerm}
                  onClearFilters={clearFilters}
                />
                <CategoriesList
                  filteredCategories={filteredCategories}
                  paginatedCategories={paginatedCategories}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalExpenses={totalExpenses}
                  onPageChange={setCurrentPage}
                />
              </div>
            </motion.div>
          </>
        )}
      </motion.div>
    </div>
  )
}

export default CategoriesPage
export { CategoriesPage as Categories }
