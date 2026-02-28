const home = async (req, res) => {
    try {
        res.render("welcome");
    } catch (error) {
        console.error(error);
        res.status(500).send("Error loading welcome page");
    }
};

export { home };