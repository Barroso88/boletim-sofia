import Dashboard from './Dashboard';
import InicioNovo from './InicioNovo';
import { getDesenhoInicio } from '../services/desenho';

// A escolha muda nas Definições (outra página), por isso basta lê-la ao abrir o Início.
const Inicio = () => (getDesenhoInicio() === 'classico' ? <Dashboard /> : <InicioNovo />);

export default Inicio;
