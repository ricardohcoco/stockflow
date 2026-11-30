import styles from "./SummaryCard.module.css";

type SummaryCardProps = {
    title: string;
    value: number;
};

export default function SummaryCard({
    title,
    value,
}: SummaryCardProps) {
    return (
        <article className={styles.card}>
            <h2 className={styles.title}>{title}</h2>
            <p className={styles.value}>{value}</p>
        </article>
    );
}