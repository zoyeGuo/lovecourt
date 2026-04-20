import Link from "next/link";
import styles from "./home-hero.module.css";

export function HomeHero() {
  return (
    <main className={styles.shell}>
      <section className={styles.hero}>
        <div className={styles.scene} aria-hidden="true" />

        <div className={styles.copy}>
          <h1 className={styles.title}>恋爱法庭</h1>
        </div>

        <div className={styles.visual}>
          <img
            src="/9-16/轻松.JPG"
            alt="坐在法官席上的小狗法官"
            width={900}
            height={1600}
            className={styles.image}
            loading="eager"
            decoding="async"
          />
        </div>

        <div className={styles.actions}>
          <p className={styles.actionLead}>
            专管情侣之间那些说大不大、说小又很气的小事
          </p>
          <div className={styles.actionPanel}>
            <Link href="/filing" className={styles.primaryAction}>
              申请开庭
            </Link>
            <Link href="/dossier" className={styles.secondaryAction}>
              查看案卷
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
