## React Easy UI

Uma biblioteca de componentes não estilizados para facilitar a usabilidade

É chato ficar repetindo sempre as mesmas coisas em todos os projetos, não é mesmo? Todo projeto você tem que criar um modal, corrigir inputs, converter Number, Date, etc. Pois bem. Essa lib traz componentes que facilitam isso, de forma livre para estilizar do jeito que você quiser.

##### Componentes presentes


> NumberInput
Já teve problemas com input type number? Quando você digita uma tecla, acaba bugando tudo? Esse componente veio pra resolver isso.
Contém botão de + e - para facilitar o uso

```typescript
// Criando um componente para moeda
<NumberInput 
value={numberValue} 
setValue={newValue => setNumberValue(newValue)} 
decimalPlaces={2}
buttons="horizontal" // horizontal | vertical | hidden
editable={true}
/>
```

> DateInput
Um componente para facilitar o uso de input type date. Você pode determinar o valor usando uma variável tipo Date, sem precisar converter.

> Modal
Modal simples, porém reutilizável, que pode ser chamado em qualquer lugar, sem depender de context nem nada do tipo.