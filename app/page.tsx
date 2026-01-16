'use client'

import { useState, useEffect } from 'react'
import { 
  DollarSign, 
  TrendingDown, 
  TrendingUp, 
  PieChart,
  Receipt,
  Tv,
  ShoppingCart,
  Gem,
  CreditCard,
  Save,
  Download,
  Menu,
  X
} from 'lucide-react'

interface Transaction {
  date: string
  description: string
  category: string
  amount: number
  notes: string
}

interface CategoryData {
  [subcategory: string]: Transaction[]
}

interface BudgetData {
  revenus: CategoryData
  factures: CategoryData
  abonnements: CategoryData
  depenses: CategoryData
  epargne: CategoryData
  dettes: CategoryData
  month: string
}

const CATEGORIES = {
  revenus: {
    name: 'Revenus',
    icon: DollarSign,
    color: 'bg-green-500',
    subcategories: ['Salaire', 'Primes & Bonus', 'Revenus Complémentaires', 'Autres Revenus']
  },
  factures: {
    name: 'Factures',
    icon: Receipt,
    color: 'bg-red-600',
    subcategories: ['Loyer/Crédit Immobilier', 'Électricité', 'Eau', 'Gaz', 'Internet/Téléphone', 'Assurances']
  },
  abonnements: {
    name: 'Abonnements',
    icon: Tv,
    color: 'bg-orange-500',
    subcategories: ['Streaming (Netflix, etc.)', 'Musique', 'Presse/Magazines', 'Logiciels/Apps', 'Salle de Sport', 'Autres Abonnements']
  },
  depenses: {
    name: 'Dépenses',
    icon: ShoppingCart,
    color: 'bg-yellow-500',
    subcategories: ['Alimentation & Courses', 'Restaurants & Sorties', 'Transports', 'Carburant', 'Santé & Pharmacie', 'Vêtements & Accessoires', 'Loisirs & Divertissement', 'Éducation & Formation', 'Cadeaux', 'Entretien Maison', 'Autres Dépenses']
  },
  epargne: {
    name: 'Épargne',
    icon: Gem,
    color: 'bg-purple-500',
    subcategories: ['Épargne de Précaution', 'Projets Futurs', 'Investissements', 'Retraite', 'Épargne Enfants']
  },
  dettes: {
    name: 'Dettes',
    icon: CreditCard,
    color: 'bg-red-800',
    subcategories: ['Crédits à la Consommation', 'Prêts Personnels', 'Cartes de Crédit', 'Autres Dettes']
  }
}

const getInitialData = (): BudgetData => {
  const initialData: BudgetData = {
    revenus: {},
    factures: {},
    abonnements: {},
    depenses: {},
    epargne: {},
    dettes: {},
    month: new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })
  }

  Object.keys(CATEGORIES).forEach(catKey => {
    const category = CATEGORIES[catKey as keyof typeof CATEGORIES]
    initialData[catKey as keyof BudgetData] = {}
    category.subcategories.forEach(sub => {
      (initialData[catKey as keyof BudgetData] as CategoryData)[sub] = []
    })
  })

  return initialData
}

export default function Home() {
  const [data, setData] = useState<BudgetData>(getInitialData())
  const [activeCategory, setActiveCategory] = useState<keyof typeof CATEGORIES | 'dashboard'>('dashboard')
  const [activeSubcategory, setActiveSubcategory] = useState<string>('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Charger les données depuis localStorage au démarrage
  useEffect(() => {
    const saved = localStorage.getItem('budgetData')
    if (saved) {
      setData(JSON.parse(saved))
    }
  }, [])

  // Sauvegarder automatiquement
  const saveData = (newData: BudgetData) => {
    setData(newData)
    localStorage.setItem('budgetData', JSON.stringify(newData))
  }

  // Calculer les totaux
  const calculateCategoryTotal = (category: keyof typeof CATEGORIES) => {
    const categoryData = data[category] as CategoryData
    let total = 0
    Object.values(categoryData).forEach(transactions => {
      transactions.forEach(t => total += t.amount)
    })
    return total
  }

  const totalRevenus = calculateCategoryTotal('revenus')
  const totalFactures = calculateCategoryTotal('factures')
  const totalAbonnements = calculateCategoryTotal('abonnements')
  const totalDepenses = calculateCategoryTotal('depenses')
  const totalEpargne = calculateCategoryTotal('epargne')
  const totalDettes = calculateCategoryTotal('dettes')
  const totalAllDepenses = totalFactures + totalAbonnements + totalDepenses + totalEpargne + totalDettes
  const solde = totalRevenus - totalAllDepenses

  // Ajouter une transaction
  const addTransaction = (category: keyof typeof CATEGORIES, subcategory: string) => {
    const newTransaction: Transaction = {
      date: new Date().toISOString().split('T')[0],
      description: '',
      category: subcategory,
      amount: 0,
      notes: ''
    }
    
    const newData = { ...data }
    const categoryData = newData[category] as CategoryData
    categoryData[subcategory] = [...(categoryData[subcategory] || []), newTransaction]
    saveData(newData)
  }

  // Mettre à jour une transaction
  const updateTransaction = (
    category: keyof typeof CATEGORIES,
    subcategory: string,
    index: number,
    field: keyof Transaction,
    value: string | number
  ) => {
    const newData = { ...data }
    const categoryData = newData[category] as CategoryData
    categoryData[subcategory][index] = {
      ...categoryData[subcategory][index],
      [field]: value
    }
    saveData(newData)
  }

  // Supprimer une transaction
  const deleteTransaction = (category: keyof typeof CATEGORIES, subcategory: string, index: number) => {
    const newData = { ...data }
    const categoryData = newData[category] as CategoryData
    categoryData[subcategory] = categoryData[subcategory].filter((_, i) => i !== index)
    saveData(newData)
  }

  // Exporter en JSON
  const exportData = () => {
    const dataStr = JSON.stringify(data, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `budget-${data.month}.json`
    link.click()
  }

  // Dashboard
  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Tableau de Bord Financier</h1>
        <div className="flex gap-2">
          <button onClick={exportData} className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700">
            <Download size={20} />
            Exporter
          </button>
          <button onClick={() => saveData(data)} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
            <Save size={20} />
            Sauvegarder
          </button>
        </div>
      </div>

      <div className="bg-gray-100 p-4 rounded-lg">
        <label className="font-semibold mr-2">Mois:</label>
        <input
          type="text"
          value={data.month}
          onChange={(e) => saveData({ ...data, month: e.target.value })}
          className="px-3 py-1 border border-gray-300 rounded"
        />
      </div>

      {/* Indicateurs principaux */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-green-500 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={24} />
            <h3 className="text-lg font-semibold">Revenus Totaux</h3>
          </div>
          <p className="text-3xl font-bold">{totalRevenus.toFixed(2)} €</p>
        </div>

        <div className="bg-red-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown size={24} />
            <h3 className="text-lg font-semibold">Dépenses Totales</h3>
          </div>
          <p className="text-3xl font-bold">{totalAllDepenses.toFixed(2)} €</p>
        </div>

        <div className={`${solde >= 0 ? 'bg-blue-500' : 'bg-red-700'} text-white p-6 rounded-lg shadow-lg`}>
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={24} />
            <h3 className="text-lg font-semibold">Reste à Dépenser</h3>
          </div>
          <p className="text-3xl font-bold">{solde.toFixed(2)} €</p>
        </div>

        <div className="bg-yellow-500 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center gap-2 mb-2">
            <PieChart size={24} />
            <h3 className="text-lg font-semibold">Budget Total</h3>
          </div>
          <p className="text-3xl font-bold">{totalRevenus.toFixed(2)} €</p>
        </div>
      </div>

      {/* Résumé par catégorie */}
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">📋 Résumé du Budget par Catégorie</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-blue-600 text-white">
              <tr>
                <th className="p-3 text-left">Catégorie</th>
                <th className="p-3 text-right">Dépensé</th>
                <th className="p-3 text-right">% du Total</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b bg-green-50">
                <td className="p-3 font-semibold">💰 Revenus</td>
                <td className="p-3 text-right font-bold text-green-600">{totalRevenus.toFixed(2)} €</td>
                <td className="p-3 text-right">100.00%</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">🧾 Factures</td>
                <td className="p-3 text-right">{totalFactures.toFixed(2)} €</td>
                <td className="p-3 text-right">{totalRevenus ? ((totalFactures / totalRevenus) * 100).toFixed(2) : '0.00'}%</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">📺 Abonnements</td>
                <td className="p-3 text-right">{totalAbonnements.toFixed(2)} €</td>
                <td className="p-3 text-right">{totalRevenus ? ((totalAbonnements / totalRevenus) * 100).toFixed(2) : '0.00'}%</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">🛒 Dépenses</td>
                <td className="p-3 text-right">{totalDepenses.toFixed(2)} €</td>
                <td className="p-3 text-right">{totalRevenus ? ((totalDepenses / totalRevenus) * 100).toFixed(2) : '0.00'}%</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">💎 Épargne</td>
                <td className="p-3 text-right">{totalEpargne.toFixed(2)} €</td>
                <td className="p-3 text-right">{totalRevenus ? ((totalEpargne / totalRevenus) * 100).toFixed(2) : '0.00'}%</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">💳 Dettes</td>
                <td className="p-3 text-right">{totalDettes.toFixed(2)} €</td>
                <td className="p-3 text-right">{totalRevenus ? ((totalDettes / totalRevenus) * 100).toFixed(2) : '0.00'}%</td>
              </tr>
              <tr className="bg-blue-600 text-white font-bold">
                <td className="p-3">SOLDE (Revenus - Dépenses)</td>
                <td className="p-3 text-right">{solde.toFixed(2)} €</td>
                <td className="p-3 text-right">-</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )

  // Rendu d'une catégorie
  const renderCategory = (categoryKey: keyof typeof CATEGORIES) => {
    const category = CATEGORIES[categoryKey]
    const categoryData = data[categoryKey] as CategoryData
    const Icon = category.icon

    return (
      <div className="space-y-6">
        <div className={`${category.color} text-white p-6 rounded-lg shadow-lg`}>
          <div className="flex items-center gap-3">
            <Icon size={32} />
            <h1 className="text-3xl font-bold">{category.name}</h1>
          </div>
        </div>

        {category.subcategories.map(subcategory => {
          const transactions = categoryData[subcategory] || []
          const subtotal = transactions.reduce((sum, t) => sum + t.amount, 0)

          return (
            <div key={subcategory} className="bg-white p-6 rounded-lg shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">{subcategory}</h2>
                <button
                  onClick={() => addTransaction(categoryKey, subcategory)}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  + Ajouter
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2 text-left">Date</th>
                      <th className="p-2 text-left">Description</th>
                      <th className="p-2 text-left">Catégorie</th>
                      <th className="p-2 text-right">Montant</th>
                      <th className="p-2 text-left">Notes</th>
                      <th className="p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((transaction, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2">
                          <input
                            type="date"
                            value={transaction.date}
                            onChange={(e) => updateTransaction(categoryKey, subcategory, index, 'date', e.target.value)}
                            className="w-full px-2 py-1 border rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={transaction.description}
                            onChange={(e) => updateTransaction(categoryKey, subcategory, index, 'description', e.target.value)}
                            className="w-full px-2 py-1 border rounded"
                            placeholder="Description"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={transaction.category}
                            onChange={(e) => updateTransaction(categoryKey, subcategory, index, 'category', e.target.value)}
                            className="w-full px-2 py-1 border rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            step="0.01"
                            value={transaction.amount}
                            onChange={(e) => updateTransaction(categoryKey, subcategory, index, 'amount', parseFloat(e.target.value) || 0)}
                            className="w-full px-2 py-1 border rounded text-right"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={transaction.notes}
                            onChange={(e) => updateTransaction(categoryKey, subcategory, index, 'notes', e.target.value)}
                            className="w-full px-2 py-1 border rounded"
                            placeholder="Notes"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            onClick={() => deleteTransaction(categoryKey, subcategory, index)}
                            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-blue-100">
                    <tr>
                      <td colSpan={3} className="p-3 font-bold text-right">Sous-total {subcategory}:</td>
                      <td className="p-3 font-bold text-right">{subtotal.toFixed(2)} €</td>
                      <td colSpan={2}></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )
        })}

        <div className={`${category.color} text-white p-4 rounded-lg`}>
          <div className="flex justify-between items-center">
            <span className="text-xl font-bold">TOTAL {category.name.toUpperCase()}</span>
            <span className="text-2xl font-bold">{calculateCategoryTotal(categoryKey).toFixed(2)} €</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-primary text-white p-4 shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">💰 Gestionnaire de Budget</h1>
          <button
            className="lg:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      <div className="container mx-auto flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className={`lg:w-64 bg-white shadow-lg lg:min-h-screen ${mobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
          <nav className="p-4 space-y-2">
            <button
              onClick={() => {
                setActiveCategory('dashboard')
                setMobileMenuOpen(false)
              }}
              className={`w-full text-left p-3 rounded-lg flex items-center gap-2 ${
                activeCategory === 'dashboard' ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'
              }`}
            >
              <PieChart size={20} />
              Tableau de Bord
            </button>

            {Object.entries(CATEGORIES).map(([key, category]) => {
              const Icon = category.icon
              return (
                <button
                  key={key}
                  onClick={() => {
                    setActiveCategory(key as keyof typeof CATEGORIES)
                    setMobileMenuOpen(false)
                  }}
                  className={`w-full text-left p-3 rounded-lg flex items-center gap-2 ${
                    activeCategory === key ? `${category.color} text-white` : 'hover:bg-gray-100'
                  }`}
                >
                  <Icon size={20} />
                  {category.name}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8">
          {activeCategory === 'dashboard' ? renderDashboard() : renderCategory(activeCategory)}
        </main>
      </div>
    </div>
  )
}
