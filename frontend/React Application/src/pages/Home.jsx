
import { Link } from "react-router-dom";

function Home() {
  const features = [
    {
      title: "Ask AI",
      description: "Ask academic questions and get clear answers from your AI assistant.",
      icon: "AI",
      path: "/ask",
      color: "primary"
    },
    {
      title: "Text Summarizer",
      description: "Summarize lengthy notes and study materials into simple content.",
      icon: "SUM",
      path: "/summarize",
      color: "success"
    },
    {
      title: "Quiz Generator",
      description: "Generate multiple-choice questions to test your knowledge.",
      icon: "QUIZ",
      path: "/quiz",
      color: "warning"
    },
    {
      title: "Chat History",
      description: "Review your previous questions and AI-generated answers.",
      icon: "LOG",
      path: "/history",
      color: "info"
    }
  ];

  return (
    <div className="home-page">

      {/* Hero Section */}
      <section className="p-5 mb-5 bg-primary text-white rounded-4 shadow-sm">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <span className="badge bg-light text-primary mb-3 px-3 py-2">
              CAMPUS AI ASSISTANT
            </span>

            <h1 className="display-5 fw-bold mb-3">
              Your Smart Learning Partner
            </h1>

            <p className="fs-5 mb-4">
              Learn smarter, understand faster, and prepare better
              with your AI-powered educational assistant.
            </p>

            <Link to="/ask" className="btn btn-light btn-lg text-primary fw-semibold">
              Start Asking AI
            </Link>
          </div>

          <div className="col-lg-4 text-center mt-4 mt-lg-0">
            <div
              className="bg-white bg-opacity-10 rounded-circle d-inline-flex
              align-items-center justify-content-center"
              style={{ width: "180px", height: "180px" }}
            >
              <span className="display-1 fw-bold">AI</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mb-5">
        <div className="mb-4">
          <h2 className="fw-bold">Explore Features</h2>
          <p className="text-muted">
            Everything you need for a smarter learning experience.
          </p>
        </div>

        <div className="row g-4">
          {features.map((feature) => (
            <div className="col-md-6 col-lg-3" key={feature.path}>
              <div className="card h-100 border-0 shadow-sm rounded-4">
                <div className="card-body p-4 d-flex flex-column">

                  <div
                    className={`bg-${feature.color} bg-opacity-10
                    text-${feature.color} rounded-3 d-flex
                    align-items-center justify-content-center fw-bold mb-4`}
                    style={{ width: "55px", height: "55px" }}
                  >
                    {feature.icon}
                  </div>

                  <h5 className="fw-bold mb-3">
                    {feature.title}
                  </h5>

                  <p className="text-muted flex-grow-1">
                    {feature.description}
                  </p>

                  <Link
                    to={feature.path}
                    className={`btn btn-outline-${feature.color} w-100`}
                  >
                    Open Feature
                  </Link>

                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Information Section */}
      <section className="bg-light rounded-4 p-4 p-md-5">
        <div className="row align-items-center">
          <div className="col-md-8">
            <h3 className="fw-bold">Make Learning Easier</h3>
            <p className="text-muted mb-md-0">
              Use AI-powered tools to understand difficult topics,
              organize study materials, and evaluate your knowledge.
            </p>
          </div>

          <div className="col-md-4 text-md-end mt-3 mt-md-0">
            <Link to="/quiz" className="btn btn-primary px-4">
              Try a Quiz
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}

export default Home;
