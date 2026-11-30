import type { Product } from "../../types/products";
import styles from "./LowStockList.module.css";

type LowStockListProps = {
    products: Product[];
};

export default function LowStockList({
    products,
}: LowStockListProps) {
    return (
        <section className={styles.container}>
            <h2 className={styles.title}>Produtos com estoque baixo</h2>

            {products.length === 0 ? (
                <p className={styles.empty}>Nenhum produto com estoque baixo.</p>
            ) : (
                <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th scope="col">Produto</th>
                            <th scope="col">Estoque atual</th>
                            <th scope="col">Estoque mínimo</th>
                        </tr>
                    </thead>

                    <tbody>
                        {products.map((product) => (
                            <tr key={product.id}>
                                <td>{product.name}</td>

                                <td className={styles.quantity}>
                                    {product.quantity}
                                </td>
                                
                                <td>{product.min_quantity}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </div>
            )}
        </section>
    )
}