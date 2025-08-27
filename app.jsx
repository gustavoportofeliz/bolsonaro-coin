import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Lock,
  User,
  DollarSign,
  CreditCard,
  ArrowRightCircle,
  ChevronLeft,
  Clipboard,
} from 'lucide-react';

// Main application component
const App = () => {
  // System constants
  const TOTAL_MOEDAS_INICIAIS = 1000000000;
  const VALOR_UNITARIO_BRL = 0.0001;
  const SENHA_ADMIN = 'admin377Fesil$';

  // Application states
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [moedasVendidas, setMoedasVendidas] = useState(0);
  const [vendas, setVendas] = useState([]);
  const [loginError, setLoginError] = useState('');

  // Simulates admin authentication
  const handleAdminLogin = (password) => {
    if (password === SENHA_ADMIN) {
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Senha incorreta. Tente novamente.');
    }
  };

  // Simulates a new sale registration
  const handleVenda = (novaVenda) => {
    setVendas(prevVendas => [...prevVendas, { ...novaVenda, id: Date.now(), status: 'Pendente' }]);
    // Use a simple modal to replace alert()
    const alertMessage = document.createElement('div');
    alertMessage.innerText = 'Pedido de compra enviado! Aguardando confirmação do administrador.';
    alertMessage.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-green-500 text-white p-4 rounded-lg shadow-lg z-50 animate-fade-in';
    document.body.appendChild(alertMessage);
    setTimeout(() => {
      alertMessage.remove();
    }, 3000);
  };

  // Simulates confirming a sales order by the admin
  const confirmarVenda = (id) => {
    const vendaIndex = vendas.findIndex(v => v.id === id);
    if (vendaIndex !== -1) {
      const venda = vendas[vendaIndex];
      const novaQuantidadeVendida = moedasVendidas + venda.quantidade;
      if (novaQuantidadeVendida <= TOTAL_MOEDAS_INICIAIS) {
        setMoedasVendidas(novaQuantidadeVendida);
        setVendas(vendas.map(v => v.id === id ? { ...v, status: 'Confirmado' } : v));
      } else {
        // Use a simple modal to replace alert()
        const alertMessage = document.createElement('div');
        alertMessage.innerText = 'Não há moedas suficientes para confirmar esta venda!';
        alertMessage.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-500 text-white p-4 rounded-lg shadow-lg z-50 animate-fade-in';
        document.body.appendChild(alertMessage);
        setTimeout(() => {
          alertMessage.remove();
        }, 3000);
      }
    }
  };

  const MoedasDisponiveis = TOTAL_MOEDAS_INICIAIS - moedasVendidas;

  // Renders the interface based on authentication state
  return (
    <div className="bg-gradient-to-br from-green-50 to-yellow-100 min-h-screen font-inter flex flex-col items-center p-4 text-gray-800">
      <div className="container mx-auto p-4 md:p-8">
        <header className="flex flex-col sm:flex-row justify-between items-center mb-6 md:mb-12 space-y-4 sm:space-y-0">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-green-700 tracking-tight leading-tight text-center sm:text-left">
            BolsonaroCoin
          </h1>
          <button
            onClick={() => setIsAdmin(!isAdmin)}
            className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            {isAdmin ? <ChevronLeft /> : <Lock />}
            <span>{isAdmin ? 'Voltar' : 'Admin'}</span>
          </button>
        </header>

        {isAdmin ? (
          isAuthenticated ? (
            <AdminDashboard
              moedasVendidas={moedasVendidas}
              moedasRestantes={MoedasDisponiveis}
              vendas={vendas}
              confirmarVenda={confirmarVenda}
              onLogout={() => setIsAuthenticated(false)}
            />
          ) : (
            <AdminLogin onLogin={handleAdminLogin} error={loginError} />
          )
        ) : (
          <UserArea
            totalMoedas={TOTAL_MOEDAS_INICIAIS}
            moedasVendidas={moedasVendidas}
            valorMoeda={VALOR_UNITARIO_BRL}
            onVenda={handleVenda}
          />
        )}
      </div>
    </div>
  );
};

// User area component for buying coins
const UserArea = ({ totalMoedas, moedasVendidas, valorMoeda, onVenda }) => {
  const [quantidade, setQuantidade] = useState('');
  const [nome, setNome] = useState('');
  const [carteira, setCarteira] = useState('');
  const [chavePix, setChavePix] = useState('');

  // Calculates the total cost in real-time
  const custoTotal = quantidade * valorMoeda;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (quantidade > 0 && nome && carteira && chavePix) {
      if (parseFloat(quantidade) + moedasVendidas <= totalMoedas) {
        onVenda({
          nome,
          carteira,
          quantidade: parseFloat(quantidade),
          custo: custoTotal,
          chavePix,
          data: new Date().toLocaleDateString('pt-BR')
        });
        // Clears the form after submission
        setNome('');
        setCarteira('');
        setQuantidade('');
        setChavePix('');
      } else {
        // Use a simple modal to replace alert()
        const alertMessage = document.createElement('div');
        alertMessage.innerText = 'A quantidade solicitada excede o total de moedas disponíveis.';
        alertMessage.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-500 text-white p-4 rounded-lg shadow-lg z-50 animate-fade-in';
        document.body.appendChild(alertMessage);
        setTimeout(() => {
          alertMessage.remove();
        }, 3000);
      }
    } else {
      // Use a simple modal to replace alert()
      const alertMessage = document.createElement('div');
      alertMessage.innerText = 'Por favor, preencha todos os campos.';
      alertMessage.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-500 text-white p-4 rounded-lg shadow-lg z-50 animate-fade-in';
      document.body.appendChild(alertMessage);
      setTimeout(() => {
        alertMessage.remove();
      }, 3000);
    }
  };

  const moedasRestantes = totalMoedas - moedasVendidas;
  const progresso = (moedasVendidas / totalMoedas) * 100;

  // Function to copy the PIX key to the clipboard
  const copyToClipboard = () => {
    // This is a robust way to copy text within the iframe environment
    const tempInput = document.createElement('input');
    tempInput.value = 'bolsonarocoin2025@gmail.com';
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    
    // Use a simple modal to replace alert()
    const alertMessage = document.createElement('div');
    alertMessage.innerText = 'Chave PIX copiada para a área de transferência!';
    alertMessage.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-green-500 text-white p-4 rounded-lg shadow-lg z-50 animate-fade-in';
    document.body.appendChild(alertMessage);
    setTimeout(() => {
      alertMessage.remove();
    }, 3000);
  };

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Coin Information Block - Adjusted for responsiveness */}
      <div className="w-full md:w-1/2 bg-white rounded-2xl shadow-xl p-6 md:p-8 transition-all duration-300 transform hover:scale-[1.01] flex flex-col justify-between">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-green-600 mb-4 text-center sm:text-left">Primeira Etapa</h2>
        
        {/* Progress Bar */}
        <div className="relative mb-6">
          <div className="w-full bg-gray-200 rounded-full h-6 sm:h-8 overflow-hidden">
            <div
              className="bg-green-500 h-full rounded-full transition-all duration-1000"
              style={{ width: `${progresso}%` }}
            ></div>
          </div>
          <p className="mt-2 text-sm text-center font-semibold text-green-700">
            {moedasVendidas.toLocaleString()} de {totalMoedas.toLocaleString()} moedas vendidas
          </p>
          <p className="text-center font-bold text-base sm:text-lg text-yellow-600 mt-1">
            {moedasRestantes.toLocaleString()} moedas disponíveis
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-center text-lg">
            <span className="font-semibold text-green-700">Valor Unitário:</span>
            <span className="font-bold text-xl text-yellow-600">R$ {valorMoeda.toFixed(4)}</span>
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-center text-lg">
            <span className="font-semibold text-green-700">Data Final da Pré-venda:</span>
            <span className="font-bold text-xl text-yellow-600">25/09/2025</span>
          </div>
        </div>
      </div>

      {/* Purchase Form - Adjusted for responsiveness */}
      <div className="w-full md:w-1/2 bg-white rounded-2xl shadow-xl p-6 md:p-8 transition-all duration-300 transform hover:scale-[1.01]">
        <h2 className="text-2xl sm:text-3xl font-bold text-green-600 mb-6 text-center sm:text-left">Compre Agora</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Nome completo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>
          <div className="relative">
            <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Endereço da carteira"
              value={carteira}
              onChange={(e) => setCarteira(e.target.value)}
              required
            />
          </div>
          <div className="relative">
            <ArrowRightCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="number"
              className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Quantidade de moedas"
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              min="1"
              required
            />
          </div>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Chave PIX do comprador"
              value={chavePix}
              onChange={(e) => setChavePix(e.target.value)}
              required
            />
          </div>
          <div className="text-right text-xl sm:text-2xl font-bold text-yellow-600">
            Custo Total: R$ {custoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 4 })}
          </div>
          
          <div className="mt-6 p-4 bg-yellow-100 border border-yellow-300 rounded-lg">
            <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2">
              <span className="font-semibold text-gray-700">Chave PIX para pagamento:</span>
              <span className="font-mono text-yellow-700 break-words text-center sm:text-left">bolsonarocoin2025@gmail.com</span>
              <button
                type="button"
                onClick={copyToClipboard}
                className="text-gray-500 hover:text-green-600 transition-colors"
                title="Copiar chave PIX"
              >
                <Clipboard />
              </button>
            </div>
            <p className="mt-2 text-sm text-gray-600 text-center sm:text-left">
              Após o pagamento, o administrador confirmará sua compra.
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-6 bg-green-500 hover:bg-green-600 text-white font-bold text-lg rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Comprar Moedas
          </button>
        </form>
      </div>
    </div>
  );
};

// Admin login component
const AdminLogin = ({ onLogin, error }) => {
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(password);
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-6 md:p-8">
      <h2 className="text-3xl font-bold text-green-600 mb-6 text-center">Login Administrativo</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-1">Senha</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="password"
              className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        <button
          type="submit"
          className="w-full py-3 px-6 bg-green-500 hover:bg-green-600 text-white font-bold rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg"
        >
          Entrar
        </button>
      </form>
    </div>
  );
};

// Admin dashboard component
const AdminDashboard = ({ moedasVendidas, moedasRestantes, vendas, confirmarVenda, onLogout }) => {
  // Data for the pie chart (recharts)
  const pieData = [
    { name: 'Moedas Vendidas', value: moedasVendidas, color: '#10B981' },
    { name: 'Moedas Restantes', value: moedasRestantes, color: '#FCD34D' },
  ];
  const COLORS = ['#10B981', '#FCD34D']; // Green and Yellow

  const allVendas = [
    ...vendas.filter(v => v.status === 'Confirmado'),
    ...vendas.filter(v => v.status === 'Pendente')
  ];

  return (
    <div className="w-full space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 space-y-4 sm:space-y-0">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-green-600 text-center sm:text-left">Dashboard Administrativo</h2>
        <button
          onClick={onLogout}
          className="flex items-center space-x-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg"
        >
          Sair
        </button>
      </div>

      {/* Sales Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold text-gray-700 mb-4">Quantidade de Moedas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold text-gray-700 mb-4">Moedas Vendidas (Histórico)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={allVendas.map((v, i) => ({
                name: `Venda ${i + 1}`,
                moedas: v.quantidade,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="moedas" stroke="#10B981" activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sales Orders Table */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-bold text-gray-700 mb-4">Pedidos de Venda</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Carteira</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantidade</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Custo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {vendas.length > 0 ? (
                vendas.map((venda) => (
                  <tr key={venda.id} className={venda.status === 'Confirmado' ? 'bg-green-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">{venda.nome}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-mono">{venda.carteira}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{venda.quantidade.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap">R$ {venda.custo.toLocaleString('pt-BR', { minimumFractionDigits: 4 })}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${venda.status === 'Confirmado' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {venda.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {venda.status === 'Pendente' && (
                        <button
                          onClick={() => confirmarVenda(venda.id)}
                          className="text-green-600 hover:text-green-900"
                        >
                          Confirmar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">Nenhuma venda registrada ainda.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default App;
