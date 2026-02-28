// Student login page controller
const studentLoginPage = async (req, res) => {
    try {
        res.render("student-login");
    } catch (error) {
        console.error(error);
        res.status(500).send("Error loading student login page");
    }
};

export { studentLoginPage };
